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
// • A product without a photo is still listed: Merchant Center then shows it as "Missing image" so the
//   admin knows which ones need a photo (Admin → Products); it goes live once a photo is uploaded.
// • Shipping: free from ₹499 (before GST), otherwise ₹49 + GST – the checkout rule for a single item.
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
  category: { name: string } | null;
};

async function feedProducts(): Promise<Row[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const out: Row[] = [];
  for (let from = 0; from < 20000; from += 1000) {
    const { data, error } = await supabase
      .from("products")
      .select("slug, sku, name, brand, manufacturer, short_description, description, price, stock, image_url, images, category:categories(name)")
      .eq("is_active", true)
      .gt("price", 0)
      .order("name")
      .range(from, from + 999);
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

const money = (n: number) => `${(Math.round(n * 100) / 100).toFixed(2)} INR`;

const absUrl = (u: string) => (/^https?:\/\//.test(u) ? u : `${SITE}${u.startsWith("/") ? "" : "/"}${u}`);

function item(p: Row) {
  const price = Number(p.price);
  const photos = [...new Set([...(p.images ?? []), ...(p.image_url ? [p.image_url] : [])].filter(Boolean))].map(absUrl);
  const title = plain(p.name).slice(0, 150);
  const description = (plain(p.description || "") || plain(p.short_description || "") || title).slice(0, 5000);
  const brand = (p.brand || p.manufacturer || "").trim();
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
    `<g:identifier_exists>no</g:identifier_exists>`,
    p.category?.name ? `<g:product_type>${esc(p.category.name)}</g:product_type>` : "",
    `<g:shipping><g:country>IN</g:country><g:price>${money(shipping)}</g:price></g:shipping>`,
  ].filter(Boolean);
  return `<item>\n${tags.map((t) => `  ${t}`).join("\n")}\n</item>`;
}

export async function GET() {
  const products = (await feedProducts()).filter((p) => p.slug);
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
