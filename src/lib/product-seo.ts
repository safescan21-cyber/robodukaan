// SEO words saved on a product (update 041): used for the product page's <title>, its Google snippet
// (meta description) and the site search. Pure helpers, shared by the product page and Admin → Products.

// What Google shows before cutting the line off. Longer text is still saved, just shortened in results.
export const SEO_TITLE_LIMIT = 60;
export const SEO_DESCRIPTION_LIMIT = 160;
// What the database accepts (update 041).
export const SEO_TITLE_MAX = 120;
export const SEO_DESCRIPTION_MAX = 320;
export const SEARCH_KEYWORDS_MAX = 1000;

const clean = (v: string | null | undefined) => (v ?? "").replace(/\s+/g, " ").trim();

// The page title. The site adds " | PCBDukaan" to every title, unless the SEO title already names the shop.
export function seoTitle(product: { seo_title?: string | null }): { absolute: string } | string | undefined {
  const t = clean(product.seo_title);
  if (!t) return undefined;
  return /pcb\s*dukaan/i.test(t) ? { absolute: t } : t;
}

// The title exactly as it shows in Google (for the preview in Admin).
export function seoTitlePreview(seo: string, name: string): string {
  const t = clean(seo) || clean(name);
  return /pcb\s*dukaan/i.test(t) ? t : `${t} | PCBDukaan`;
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
