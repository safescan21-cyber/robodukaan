// SEO words saved on a product, page or blog post (updates 041 and 042): used for the <title>, the Google
// snippet (meta description), the site search and the chat. Pure helpers, shared by the website and the admin.

import { formatINR, importLead, onRequest } from "./format";

export type SeoFields = {
  seo_title?: string | null;
  seo_description?: string | null;
  search_keywords?: string | null;
  focus_keyword?: string | null;
};

// What Google shows before cutting the line off; Admin → SEO accepts up to this many characters.
export const SEO_TITLE_LIMIT = 60;
export const SEO_DESCRIPTION_LIMIT = 155;
export const FOCUS_KEYWORD_MAX = 100;
// What the database accepts for products (update 041), so longer text saved earlier is kept until it's edited.
export const SEO_TITLE_MAX = 120;
export const SEO_DESCRIPTION_MAX = 320;
export const SEARCH_KEYWORDS_MAX = 1000;

const clean = (v: string | null | undefined) => (v ?? "").replace(/\s+/g, " ").trim();

const BRAND_SUFFIX = " | PCBDukaan";
// " | PCBDukaan" is added unless the SEO title already names the shop or would no longer fit in Google's 60 characters.
const withBrand = (t: string) => (/pcb\s*dukaan/i.test(t) || t.length + BRAND_SUFFIX.length > SEO_TITLE_LIMIT ? t : t + BRAND_SUFFIX);

// The product page's title from its SEO title, exactly as shown.
export function seoTitle(product: { seo_title?: string | null }): { absolute: string } | undefined {
  const t = clean(product.seo_title);
  return t ? { absolute: withBrand(t) } : undefined;
}

// The title exactly as it shows in Google (for the preview in Admin).
export function seoTitlePreview(seo: string, name: string): string {
  const t = clean(seo);
  return t ? withBrand(t) : `${clean(name)}${BRAND_SUFFIX}`;
}

export function seoDescription(product: { seo_description?: string | null }): string | undefined {
  return clean(product.seo_description) || undefined;
}

// "bc547, npn transistor; small signal" → ["bc547", "npn transistor", "small signal"]
export function keywordList(v: string | null | undefined): string[] {
  return clean(v).split(/[,;\n|]+/).map((s) => s.trim()).filter(Boolean);
}

// Stored form: one comma-separated line, no repeats, within the database limit.
export function normalizeKeywords(v: string): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of keywordList(v)) {
    const key = k.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const next = [...out, k].join(", ");
    if (next.length > SEARCH_KEYWORDS_MAX) break;
    out.push(k);
  }
  return out.join(", ");
}

// All words saved for search: the focus keyword first, then the search keywords, without repeats.
export function allKeywords(f: SeoFields): string[] {
  return keywordList(normalizeKeywords([clean(f.focus_keyword), f.search_keywords ?? ""].filter(Boolean).join(", ")));
}

// Does a customer's search match one of the saved keywords? "24v smps" finds "24v smps din rail" and the other way round.
export function matchesKeywords(q: string, keywords: string[]): boolean {
  const norm = (s: string) => ` ${s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim()} `;
  const query = norm(q);
  if (query.trim().length < 2) return false;
  return keywords.some((k) => {
    const key = norm(k);
    return key.trim().length >= 2 && (key.includes(query.trimEnd()) || query.includes(key));
  });
}

// Form values → what is saved (empty = null), or a message when something is too long.
// Text saved earlier that is longer than today's limits is accepted as long as it isn't changed.
export function cleanSeoFields(f: SeoFields, before: SeoFields = {}): { values: Required<SeoFields> } | { error: string } {
  const title = clean(f.seo_title), description = clean(f.seo_description), focus = clean(f.focus_keyword);
  if (title.length > SEO_TITLE_LIMIT && title !== clean(before.seo_title)) return { error: `SEO title is ${title.length} characters – the most is ${SEO_TITLE_LIMIT}.` };
  if (description.length > SEO_DESCRIPTION_LIMIT && description !== clean(before.seo_description)) return { error: `SEO description is ${description.length} characters – the most is ${SEO_DESCRIPTION_LIMIT}.` };
  if (focus.length > FOCUS_KEYWORD_MAX) return { error: `Focus keyword is ${focus.length} characters – the most is ${FOCUS_KEYWORD_MAX}.` };
  if (clean(f.search_keywords).length > SEARCH_KEYWORDS_MAX) return { error: `Search keywords are too long – the most is ${SEARCH_KEYWORDS_MAX} characters in total.` };
  return { values: {
    seo_title: title || null, seo_description: description || null,
    search_keywords: normalizeKeywords(f.search_keywords ?? "") || null, focus_keyword: focus || null,
  } };
}

// The product page's usual Google snippet, used while no SEO description is saved.
// Short descriptions get price, stock and delivery added, so search results show a useful line.
export function usualProductDescription(
  p: { short_description?: string | null; description?: string | null; price: number; stock: number; lead_days_min?: number | null; lead_days_max?: number | null },
  t: (key: string, vars?: Record<string, string | number>) => string,
): string | undefined {
  const base = (p.short_description ?? p.description ?? "").trim();
  const tail = onRequest(p) ? t("meta.productTailRequest") : t(p.stock > 0 ? (importLead(p) ? "meta.productTailImport" : "meta.productTail") : "meta.productTailOut", { price: formatINR(p.price) });
  return (base.length < 110 ? `${base}${base && !/[.!?]$/.test(base) ? "." : ""} ${tail}` : base).trim().slice(0, 160) || undefined;
}
