"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { adminField, revalidateCatalog } from "@/lib/admin";
import { fetchAll } from "@/lib/fetch-all";
import { useI18n } from "@/i18n/client";
import { Pager } from "@/components/Pager";
import { SeoCsv } from "@/components/admin/seo/SeoCsv";
import { NOT_SAVED, SeoBadges, SeoEditor, dbMessage } from "@/components/admin/seo/SeoEditor";
import { pageSeoMeta } from "@/lib/page-seo";
import { seoTitlePreview, usualProductDescription, type SeoFields } from "@/lib/product-seo";
import type { Category } from "@/lib/types";

const PAGE = 25;
type Row = SeoFields & {
  id: string; sku: string; slug: string; name: string; short_description: string | null; description: string | null;
  price: number; stock: number; lead_days_min?: number | null; lead_days_max?: number | null; is_active: boolean; category: { name: string } | null;
};
const COLS = "id, sku, slug, name, short_description, description, price, stock, lead_days_min, lead_days_max, is_active, seo_title, seo_description, search_keywords, focus_keyword, category:categories(name)";

const MISSING: [string, string, (keyof SeoFields)[]][] = [
  ["any", "Anything missing", ["seo_title", "seo_description", "search_keywords", "focus_keyword"]],
  ["title", "SEO title missing", ["seo_title"]],
  ["description", "SEO description missing", ["seo_description"]],
  ["keywords", "Search keywords missing", ["search_keywords"]],
  ["focus", "Focus keyword missing", ["focus_keyword"]],
];

// Admin → SEO → Products: Google title, snippet and keywords of every product, one by one or from a CSV.
export default function SeoProductsPage() {
  const { t } = useI18n();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<Pick<Category, "id" | "name">[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [missing, setMissing] = useState("");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);   // goes up after an import, to read the list again

  // The products matching the search and filters (used for the list and for the export).
  const query = useCallback((cols: string, count = false) => {
    let req = getSupabase().from("products").select(cols, count ? { count: "exact" } : undefined).order("name").order("id");
    const term = q.trim().replace(/[%,()*\\"]/g, " ").trim();
    if (term) req = req.or(["name", "sku", "brand", "seo_title", "search_keywords", "focus_keyword"].map((c) => `${c}.ilike.%${term}%`).join(","));
    if (category) req = req.eq("category_id", Number(category));
    const fields = MISSING.find(([k]) => k === missing)?.[2];
    if (fields) req = req.or(fields.flatMap((f) => [`${f}.is.null`, `${f}.eq.""`]).join(","));
    return req;
  }, [q, category, missing]);

  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const { data, count, error } = await query(COLS, true).range(page * PAGE, page * PAGE + PAGE - 1);
      if (!current) return;   // a newer search is already running
      setError(error ? dbMessage(error.message) : null);
      setRows(((data ?? []) as unknown as Row[]).map((p) => ({ ...p, price: Number(p.price) })));
      setTotal(count ?? 0);
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [query, page, reload]);
  useEffect(() => {
    getSupabase().from("categories").select("id, name").order("sort_order").then(({ data }) => setCategories(data ?? []));
  }, []);

  const filter = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { set(e.target.value); setPage(0); setOpen(null); };

  async function save(row: Row, values: Required<SeoFields>) {
    const { data, error } = await getSupabase().from("products").update({ ...values, updated_at: new Date().toISOString() }).eq("id", row.id).select("id");
    if (error) return dbMessage(error.message);
    if (!data?.length) return NOT_SAVED;
    // Kept in the list even if it no longer matches the "missing" filter, so the next row doesn't jump under the cursor.
    setRows((cur) => cur?.map((r) => (r.id === row.id ? { ...r, ...values } : r)) ?? null);
    revalidateCatalog([`/products/${row.slug}`]);
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-md bg-white p-4 ring-1 ring-slate-200 sm:grid-cols-3">
        <label className="text-sm font-medium">Search<input type="search" value={q} onChange={filter(setQ)} placeholder="Name, SKU, brand or keyword" className={adminField} /></label>
        <label className="text-sm font-medium">Category
          <select value={category} onChange={filter(setCategory)} className={adminField}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Missing SEO
          <select value={missing} onChange={filter(setMissing)} className={adminField}>
            <option value="">All products</option>
            {MISSING.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
      </div>

      <SeoCsv total={total} filtered={!!(q.trim() || category || missing)} onImported={() => { setPage(0); setOpen(null); setReload((n) => n + 1); }}
        loadRows={() => fetchAll((from, to) => query("sku, name, seo_title, seo_description, search_keywords, focus_keyword, category:categories(slug)").range(from, to))} />

      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {rows === null && <div className="h-64 animate-pulse rounded-md bg-slate-100" />}
      {rows?.length === 0 && !error && <p className="rounded-md bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">No products match.</p>}
      {!!rows?.length && (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-md bg-white ring-1 ring-slate-200">
          {rows.map((r) => (
            <li key={r.id}>
              <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                <div className="min-w-0 flex-1 basis-64 text-sm">
                  <p className="font-semibold">{r.name}{!r.is_active && <span className="ms-2 rounded bg-slate-200 px-1.5 py-0.5 text-xs font-normal">Hidden</span>}</p>
                  <p className="text-xs text-slate-500">{r.sku}{r.category ? ` · ${r.category.name}` : ""}</p>
                </div>
                <SeoBadges row={r} />
                <button type="button" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="text-sm font-semibold text-brand-700 hover:underline">{open === r.id ? "Close" : "Edit"}</button>
              </div>
              {open === r.id && (() => {
                const guide = pageSeoMeta(`/products/${r.slug}`, "en");
                return (
                  <SeoEditor saved={r} save={(v) => save(r, v)} onClose={() => setOpen(null)} path={`/products/${r.slug}`}
                    usualTitle={(guide.title as { absolute?: string } | undefined)?.absolute ?? seoTitlePreview("", r.name)}
                    usualDescription={guide.description ?? usualProductDescription(r, t) ?? ""}
                    shownTitle={(v) => seoTitlePreview(v, r.name)} />
                );
              })()}
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pageSize={PAGE} total={total} onPage={(p) => { setPage(p); setOpen(null); }} />
    </div>
  );
}
