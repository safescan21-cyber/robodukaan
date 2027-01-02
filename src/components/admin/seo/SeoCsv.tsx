"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { revalidateCatalog } from "@/lib/admin";
import { fetchAll } from "@/lib/fetch-all";
import { parseCsv, toCsv } from "@/lib/product-import";
import { CLEAR_WORD, SEO_CSV_COLUMNS, planSeoImport, type SeoCsvProduct, type SeoCsvRow } from "@/lib/seo-csv";
import { NOT_SAVED, dbMessage } from "./SeoEditor";

type ExportRow = { sku: string; name: string; category: { slug: string } | null; seo_title: string | null; seo_description: string | null; search_keywords: string | null; focus_keyword: string | null };
type Loaded = Promise<{ data: unknown[]; error: { message: string } | null }>;

// Export the listed products' SEO words to a CSV, edit it in Excel or Google Sheets, import it again.
// The import shows what will change before anything is saved.
export function SeoCsv({ total, filtered, loadRows, onImported }: { total: number; filtered: boolean; loadRows: () => Loaded; onImported: () => void }) {
  const [plan, setPlan] = useState<{ name: string; rows: SeoCsvRow[] } | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [failed, setFailed] = useState<{ sku: string; message: string }[]>([]);

  async function exportCsv() {
    setBusy("Exporting…"); setError(null);
    const { data, error } = await loadRows();
    setBusy("");
    if (error) return setError(dbMessage(error.message));
    const rows = (data as ExportRow[]).map((p) => [p.sku, p.name, p.category?.slug, p.seo_title, p.seo_description, p.search_keywords, p.focus_keyword]);
    const url = URL.createObjectURL(new Blob([toCsv([[...SEO_CSV_COLUMNS], ...rows])], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `pcbdukaan-seo-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function read(file: File | undefined) {
    setPlan(null); setError(null); setDone(null); setFailed([]);
    if (!file) return;
    if (/\.xlsx?$/i.test(file.name)) return setError("This is an Excel file. Save it as “CSV UTF-8” (Excel: File → Save As; Google Sheets: File → Download → CSV), then choose that file.");
    setBusy("Checking the file…");
    // All products, hidden ones too: the file may hold more than the current filter shows.
    const { data, error } = await fetchAll<SeoCsvProduct>((from, to) =>
      getSupabase().from("products").select("id, sku, slug, seo_title, seo_description, search_keywords, focus_keyword").order("id").range(from, to));
    setBusy("");
    if (error) return setError(dbMessage(error.message));
    const result = planSeoImport(parseCsv(await file.text()), data);
    if (result.error) return setError(result.error);
    setPlan({ name: file.name, rows: result.rows });
  }

  const changes = plan?.rows.filter((r) => r.status === "update") ?? [];
  const errors = plan?.rows.filter((r) => r.status === "error") ?? [];
  const same = plan?.rows.filter((r) => r.status === "same").length ?? 0;

  async function apply() {
    setError(null);
    const bad: { sku: string; message: string }[] = [];
    const saved: string[] = [];
    const queue = [...changes];
    // A few at a time: quick for thousands of products without flooding the small server.
    const worker = async () => {
      for (let r = queue.shift(); r; r = queue.shift()) {
        const { data, error } = await getSupabase().from("products").update({ ...r.values, updated_at: new Date().toISOString() }).eq("id", r.product!.id).select("id");
        if (error || !data?.length) bad.push({ sku: r.sku, message: error ? dbMessage(error.message) : NOT_SAVED });
        else saved.push(`/products/${r.product!.slug}`);
        setBusy(`Saving ${saved.length + bad.length} of ${changes.length}…`);
      }
    };
    await Promise.all(Array.from({ length: 5 }, worker));
    setBusy("Refreshing the website…");
    if (saved.length) await revalidateCatalog(saved.slice(0, 50));
    setBusy(""); setPlan(null); setFailed(bad);
    setDone(`${saved.length} product${saved.length === 1 ? "" : "s"} updated.`);
    onImported();
  }

  return (
    <section className="space-y-3 rounded-md bg-white p-4 text-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={!!busy || !total} onClick={exportCsv} className="rounded-md px-3 py-2 font-semibold ring-1 ring-slate-300 hover:ring-brand-600 disabled:opacity-50">
          Export CSV ({filtered ? `${total} listed` : `all ${total}`})
        </button>
        <label className={`cursor-pointer rounded-md px-3 py-2 font-semibold ring-1 ring-slate-300 focus-within:ring-2 focus-within:ring-brand-600 hover:ring-brand-600 ${busy ? "pointer-events-none opacity-50" : ""}`}>
          Import CSV
          <input type="file" accept=".csv,text/csv" disabled={!!busy} className="sr-only" onChange={(e) => { read(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {busy && <span role="status" className="text-slate-600">{busy}</span>}
      </div>
      <p className="text-xs text-slate-500">
        Products are matched by <b>sku</b>. Only the SEO columns are changed; name and category are there to help you. An empty cell leaves the saved text as it is – write <b>{CLEAR_WORD}</b> to empty a field.
      </p>
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-red-700">{error}</p>}
      {done && <p role="status" className="rounded bg-emerald-50 p-3 text-emerald-800">{done}</p>}
      {failed.length > 0 && <ul className="max-h-40 overflow-y-auto rounded bg-red-50 p-3 text-red-700">{failed.map((f) => <li key={f.sku}>{f.sku}: {f.message}</li>)}</ul>}
      {plan && (
        <div className="space-y-3 border-t border-slate-200 pt-3">
          <p><b>{plan.name}</b>: {changes.length} to update, {same} unchanged{errors.length > 0 && <span className="text-red-700">, {errors.length} with a problem (skipped)</span>}</p>
          {errors.length > 0 && <ul className="max-h-40 overflow-y-auto rounded bg-red-50 p-3 text-red-700">{errors.map((r) => <li key={r.line}>Row {r.line}{r.sku ? ` (${r.sku})` : ""}: {r.error}</li>)}</ul>}
          {changes.length > 0 && (
            <div className="max-h-72 overflow-auto rounded ring-1 ring-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-slate-50"><tr><th className="p-2">SKU</th><th className="p-2">New text</th></tr></thead>
                <tbody>
                  {changes.slice(0, 100).map((r) => (
                    <tr key={r.line} className="border-t border-slate-100 align-top">
                      <td className="whitespace-nowrap p-2 font-mono">{r.sku}</td>
                      <td className="p-2">{Object.entries(r.values!).map(([k, v]) => <p key={k}><span className="text-slate-500">{k}:</span> {v ?? <i>emptied</i>}</p>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {changes.length > 100 && <p className="p-2 text-xs text-slate-500">…and {changes.length - 100} more.</p>}
            </div>
          )}
          <div className="flex gap-2">
            <button type="button" disabled={!!busy || !changes.length} onClick={apply} className="rounded-md bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">Update {changes.length} product{changes.length === 1 ? "" : "s"}</button>
            <button type="button" disabled={!!busy} onClick={() => setPlan(null)} className="rounded-md px-4 py-2 ring-1 ring-slate-300">Cancel</button>
          </div>
        </div>
      )}
    </section>
  );
}
