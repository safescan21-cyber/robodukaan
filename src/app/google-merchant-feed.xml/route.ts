import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "@/lib/supabase";
import { FREE_SHIPPING_FROM, gstFor, SHIPPING_FEE } from "@/lib/format";

// Google Merchant Center product feed (RSS 2.0 with the g: namespace).
// In Merchant Center → Products → Data sources → Add product source → "Add products from a file"
// → "Enter a link to your file": https://pcbdukaan.com/google-merchant-feed.xml (daily fetch).
//
// Rules (match what the product page shows, or Google disapproves the item):
// • Only active products with a real price (> 0). "Price on request" items (SMC etc.)
//   and products in categories the admin hid are left out (hidden ones are already blocked by the database).
// • Prices in India must include tax → price + 18% GST, same as the product page and its JSON-LD.
// • A product without a photo is left out: Google disapproves it anyway ("Missing image"). It joins the feed
//   on its own once a photo is uploaded (Admin → Products).
// • The drawn package pictures (/pd-*.jpg) carry a caption ("TO-92 package · Representative image …"), which
//   Google rejects as a promotional overlay. The feed sends the same drawings without the caption:
//   public/feed-pd-*.jpg, made from public/pd-*.jpg by cutting off the caption band. The site keeps the captioned ones.
//   (They sit in public/ itself, not a folder: addresses with a dot skip the /en rewrite in next.config.ts.)
// • Shipping: free from ₹499 (before GST), otherwise ₹49 + GST – the checkout rule for a single item.
// • Brand + part number (MPN) are sent when the product has a real brand, so Google can match the part;
//   placeholder brands ("Various", "Generic" …) are left out and the item is marked identifier_exists=no.
// • google_product_category is set where the category is clear (parts by their name, drive/control boards);
//   for the rest Google picks one itself.
// • Products imported to order (update 043) are left out: they aren't in stock in India.
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com").replace(/\/$/, "");

type Row = {
  slug: string;
  sku: string;
  name: string;
  brand: string | null;
  manufacturer: string | null;
  short_description: string | null;
  description: string | null;
  price: number | string;
  stock: number;
  image_url: string | null;
  images: string[] | null;
  category: { name: string; slug: string } | null;
};

async function feedProducts(): Promise<Row[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const out: Row[] = [];
  let skipImported = true;
  for (let from = 0; from < 20000; from += 1000) {
    let request = supabase
      .from("products")
      .select("slug, sku, name, brand, manufacturer, short_description, description, price, stock, image_url, images, category:categories(name, slug)")
      .eq("is_active", true)
      .gt("price", 0);
    if (skipImported) request = request.is("lead_days_max", null);
    const { data, error } = await request.order("name").order("id").range(from, from + 999);
    // The column comes with update 043: without it there are no imported products to leave out.
    if (error && skipImported && /lead_days_max/.test(error.message)) {
      skipImported = false;
      from -= 1000;
      continue;
    }
    if (error) {
      console.error("google-merchant-feed", error.message);
      break;
    }
    out.push(...((data ?? []) as unknown as Row[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}

const esc = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Plain text for Google: no HTML/markdown, single spaces.
const plain = (s: string) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/[*_#`>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Brands that only mean "no brand" – Google rejects these as brand names.
const NO_BRAND = /^(various|generic|unbranded|no ?brand|n\/?a|na|none|unknown|multiple|assorted|others?|-+)$/i;
function cleanBrand(raw: string) {
  const b = raw.split("\n")[0].replace(/^originally\s+/i, "").replace(/\s+/g, " ").trim();
  return NO_BRAND.test(b) ? "" : b.slice(0, 70);
}

// The manufacturer part number: the SKU without our stock-list prefix, when it looks like a part number.
function mpnFor(sku: string) {
  const m = (sku || "").replace(/^PD-SC-/i, "").trim();
  return /^[A-Z0-9][A-Z0-9./+#-]{1,69}$/i.test(m) ? m : "";
}

// "tantalum tantalum capacitor" → "tantalum capacitor"
const dedupeWords = (s: string) => s.replace(/\b([A-Za-z]{2,})(\s+\1\b)+/gi, "$1");

// Google product taxonomy ids (Electronics > Circuit Boards & Components > …).
// Parts in Semiconductors & ICs are sorted by what their name says; first match wins.
const PART_CATEGORY: [RegExp, number][] = [
  [/\bmicrocontroller|\bmcu\b/i, 3949], // Semiconductors > Microcontrollers
  [/\bresistor|\btrimpot|\bpotentiometer|\bpreset\b|\bvaristor|\bthermistor|\bmov\b/i, 3424], // Passive > Resistors
  [/\bcapacitor/i, 3220], // Passive > Capacitors
  [/\binductor|\bchoke\b/i, 3121], // Passive > Inductors
  [/\bcrystal\b|\boscillator\b|\bresonator\b/i, 7260], // Passive > Electronic Oscillators
  [/\bdiode|\brectifier|\bzener|\bschottky|\btvs\b/i, 3632], // Semiconductors > Diodes
  [/\b(ic|ics|op-?amp|opamp|regulator|comparator|timer|eprom|eeprom|driver|optocoupler|opto-?isolator|microprocessor|voltage reference)\b/i, 7257], // Semiconductors > Integrated Circuits & Chips
  [/\btransistor|\bmosfet|\bigbt|\bdarlington|\bjfet\b|\bbjt\b/i, 3094], // Semiconductors > Transistors
];
const CATEGORY_DEFAULT: Record<string, number> = {
  semiconductors: 3991, // Circuit Boards & Components > Semiconductors (SCRs, triacs and anything not matched above)
  "industrial-control-boards": 7264, // Circuit Boards & Components > Printed Circuit Boards
  "vfd-motor-drives": 7264,
};
function googleCategory(p: Row) {
  const slug = p.category?.slug ?? "";
  if (slug === "semiconductors") {
    const hit = PART_CATEGORY.find(([re]) => re.test(p.name));
    if (hit) return hit[1];
  }
  return CATEGORY_DEFAULT[slug] ?? 0;
}

const money = (n: number) => `${(Math.round(n * 100) / 100).toFixed(2)} INR`;

const absUrl = (u: string) => (/^https?:\/\//.test(u) ? u : `${SITE}${u.startsWith("/") ? "" : "/"}${u}`);

// "/pd-to92.jpg" or "https://pcbdukaan.com/pd-to92.jpg" → the same drawing without its caption.
const PACKAGE_PICTURE = /^(?:https?:\/\/(?:www\.)?pcbdukaan\.com)?\/(pd-[a-z0-9_]+\.jpg)$/i;
const feedImage = (u: string) => {
  const m = u.trim().match(PACKAGE_PICTURE);
  return m ? `${SITE}/feed-${m[1].toLowerCase()}` : absUrl(u.trim());
};

function item(p: Row) {
  const price = Number(p.price);
  const photos = [...new Set([...(p.images ?? []), ...(p.image_url ? [p.image_url] : [])].filter(Boolean))].map(feedImage);
  const title = dedupeWords(plain(p.name)).slice(0, 150);
  const description = (plain(p.description || "") || plain(p.short_description || "") || title).slice(0, 5000);
  const brand = cleanBrand(p.brand || p.manufacturer || "");
  const mpn = brand ? mpnFor(p.sku) : "";
  const gpc = googleCategory(p);
  const shipping = price >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE + gstFor(SHIPPING_FEE);
  const tags = [
    `<g:id>${esc(p.sku || p.slug)}</g:id>`,
    `<g:title>${esc(title)}</g:title>`,
    `<g:description>${esc(description)}</g:description>`,
    `<g:link>${esc(`${SITE}/products/${p.slug}`)}</g:link>`,
    photos[0] ? `<g:image_link>${esc(photos[0])}</g:image_link>` : "",
    ...photos.slice(1, 11).map((u) => `<g:additional_image_link>${esc(u)}</g:additional_image_link>`),
    `<g:availability>${p.stock > 0 ? "in_stock" : "out_of_stock"}</g:availability>`,
    `<g:price>${money(price + gstFor(price))}</g:price>`,
    `<g:condition>new</g:condition>`,
    brand ? `<g:brand>${esc(brand)}</g:brand>` : "",
    mpn ? `<g:mpn>${esc(mpn)}</g:mpn>` : `<g:identifier_exists>no</g:identifier_exists>`,
    gpc ? `<g:google_product_category>${gpc}</g:google_product_category>` : "",
    p.category?.name ? `<g:product_type>${esc(p.category.name)}</g:product_type>` : "",
    `<g:shipping><g:country>IN</g:country><g:price>${money(shipping)}</g:price></g:shipping>`,
  ].filter(Boolean);
  return `<item>\n${tags.map((t) => `  ${t}`).join("\n")}\n</item>`;
}

export async function GET() {
  const products = (await feedProducts()).filter((p) => p.slug && (p.image_url || p.images?.some(Boolean)));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>PCBDukaan</title>
<link>${SITE}</link>
<description>PCBDukaan – industrial electronics, spares and modules</description>
${products.map(item).join("\n")}
</channel>
</rss>
`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
