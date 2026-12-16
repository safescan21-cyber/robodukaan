import { supabase } from "@/lib/supabase";
import { getCompany } from "@/lib/data";
import { clientIp } from "@/lib/client-ip";
import { computeQuote, type QuoteProduct } from "@/lib/chat-quote";
import { quotationPdf, quoteNumber } from "@/lib/quote-pdf";

// PDF quotation for the website chat: /api/quote-pdf?items=slug:qty,slug:qty[&to=Name]
// Prices, stock and bulk breaks are read fresh from the catalogue (never from the link), so the PDF always
// matches the shop. items=sample → a sample quotation for Admin → Company details.
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 40) return false;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

const COLS = "id, slug, sku, name, price, price_tiers, stock, hsn_code, is_active";
type Row = { id: string; slug: string; sku: string | null; name: string; price: number; price_tiers: unknown; stock: number; hsn_code: string | null };
const toQuote = (r: Row): QuoteProduct => ({ id: r.id, slug: r.slug, sku: r.sku, name: r.name, price: Number(r.price), tiers: r.price_tiers, stock: r.stock, hsn: r.hsn_code });

export async function GET(request: Request) {
  if (!allowed(clientIp(request.headers))) return new Response("Too many quotations – please wait a few minutes.", { status: 429 });
  const url = new URL(request.url);
  const raw = (url.searchParams.get("items") ?? "").slice(0, 600);
  const sample = raw === "sample";

  let wanted: { slug: string; qty: number }[] = [];
  let rows: Row[] = [];
  if (sample) {
    const { data } = await supabase.from("products").select(COLS).eq("is_active", true).gt("price", 0).order("is_featured", { ascending: false }).limit(2);
    rows = (data ?? []) as Row[];
    wanted = rows.map((r, i) => ({ slug: r.slug, qty: i === 0 ? 10 : 2 }));
  } else {
    for (const part of raw.split(",")) {
      const m = part.trim().match(/^([a-z0-9-]{1,90}):(\d{1,5})$/);
      if (m && Number(m[2]) >= 1 && !wanted.some((w) => w.slug === m[1])) wanted.push({ slug: m[1], qty: Number(m[2]) });
    }
    wanted = wanted.slice(0, 12);
    if (!wanted.length) return new Response("No products in this quotation link.", { status: 400 });
    const { data } = await supabase.from("products").select(COLS).in("slug", wanted.map((w) => w.slug)).eq("is_active", true);
    rows = (data ?? []) as Row[];
  }
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const found = wanted.filter((w) => bySlug.has(w.slug)).map((w) => ({ p: toQuote(bySlug.get(w.slug)!), qty: w.qty }));
  if (!found.length) return new Response("These products are no longer available. Please ask the chat for a new quotation.", { status: 404 });

  const priced = found.filter((f) => f.p.price > 0);
  const onRequest = found.filter((f) => !(f.p.price > 0)).map((f) => ({ name: f.p.name, slug: f.p.slug, qty: f.qty, sku: f.p.sku }));
  const number = quoteNumber();
  const to = (url.searchParams.get("to") ?? "").replace(/[^\p{L}\p{N} .,&()'-]/gu, "").trim().slice(0, 80);
  const pdf = await quotationPdf({ company: await getCompany(), totals: computeQuote(priced), onRequest, number, preparedFor: to || undefined, sample });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Quotation-${number}.pdf"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
