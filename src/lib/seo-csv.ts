// Bulk SEO words for products (Admin → SEO → Products → Import / Export). Rows are matched by SKU and only the
// four SEO columns are ever changed. Pure functions: no network here.
import { cleanSeoFields, type SeoFields } from "./product-seo";

export const SEO_CSV_COLUMNS = ["sku", "name", "category", "seo_title", "seo_description", "search_keywords", "focus_keyword"] as const;
const FIELDS = ["seo_title", "seo_description", "search_keywords", "focus_keyword"] as const;
type Field = (typeof FIELDS)[number];

const ALIASES: Record<string, Field | "sku"> = {
  part_number: "sku", part_no: "sku",
  meta_title: "seo_title", title_tag: "seo_title", page_title: "seo_title",
  meta_description: "seo_description",
  keywords: "search_keywords", seo_keywords: "search_keywords", meta_keywords: "search_keywords",
  focus: "focus_keyword", focus_keyphrase: "focus_keyword", main_keyword: "focus_keyword",
};
// Written in a cell to empty that field (an empty cell leaves it as it is).
export const CLEAR_WORD = "CLEAR";

export type SeoCsvProduct = { id: string; sku: string; slug: string } & SeoFields;
export type SeoCsvRow = {
  line: number;
  sku: string;
  status: "update" | "same" | "error";
  error?: string;
  product?: SeoCsvProduct;
  values?: Partial<Record<Field, string | null>>;   // only the fields that change
};

const keyOf = (sku: string) => sku.trim().toUpperCase().replace(/\s+/g, "-");

export function planSeoImport(table: string[][], products: SeoCsvProduct[]): { rows: SeoCsvRow[]; error?: string } {
  if (table.length < 2) return { rows: [], error: "The file has no rows under the header." };
  const header = table[0].map((h) => {
    const n = h.trim().toLowerCase().replace(/[\s.-]+/g, "_");
    return n === "sku" || (FIELDS as readonly string[]).includes(n) ? n : ALIASES[n] ?? null;
  });
  const columns = FIELDS.filter((f) => header.includes(f));
  if (!header.includes("sku") || !columns.length) return { rows: [], error: "The first row must have the column sku and at least one of seo_title, seo_description, search_keywords, focus_keyword. Export first to get a file in the right layout." };
  const twice = [...columns, "sku"].find((c) => header.filter((h) => h === c).length > 1);
  if (twice) return { rows: [], error: `The column ${twice} appears twice.` };
  const bySku = new Map(products.map((p) => [keyOf(p.sku), p]));
  const seen = new Set<string>();
  const rows = table.slice(1).map((cells, i): SeoCsvRow => {
    const get = (c: string) => (cells[header.indexOf(c)] ?? "").trim();
    const sku = keyOf(get("sku"));
    const row = { line: i + 2, sku };
    const fail = (error: string): SeoCsvRow => ({ ...row, status: "error", error });
    if (!sku) return fail("SKU is empty");
    if (seen.has(sku)) return fail("This SKU appears twice in the file");
    seen.add(sku);
    const product = bySku.get(sku);
    if (!product) return fail("No product with this SKU");
    const next: SeoFields = { ...product };
    for (const c of columns) {
      const v = get(c);
      if (v) next[c] = v === CLEAR_WORD ? null : v;
    }
    const checked = cleanSeoFields(next, product);
    if ("error" in checked) return fail(checked.error);
    const values = Object.fromEntries(columns.filter((c) => get(c) && checked.values[c] !== (product[c] || null)).map((c) => [c, checked.values[c]]));
    return { ...row, product, values, status: Object.keys(values).length ? "update" : "same" };
  });
  return { rows };
}
