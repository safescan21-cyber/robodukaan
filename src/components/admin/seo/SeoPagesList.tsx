"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { adminField, revalidateCatalog } from "@/lib/admin";
import { fetchAll } from "@/lib/fetch-all";
import type { SeoFields } from "@/lib/product-seo";
import type { PageSeoRow } from "@/lib/types";
import type { SeoPage } from "@/lib/seo-pages";
import { NOT_SAVED, SeoBadges, SeoEditor, dbMessage } from "./SeoEditor";

export function SeoPagesList({ pages }: { pages: SeoPage[] }) {
  const [saved, setSaved] = useState<Record<string, SeoFields> | null>(null);
  const [q, setQ] = useState("");
  const [group, setGroup] = useState("");
  const [missing, setMissing] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await fetchAll<PageSeoRow>((from, to) => getSupabase().from("page_seo").select("*").order("path").range(from, to));
    setError(error ? dbMessage(error.message) : null);
    setSaved(Object.fromEntries(data.map((r) => [r.path, r])));
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function save(path: string, values: Required<SeoFields>) {
    const { data, error } = await getSupabase().from("page_seo").upsert({ path, ...values, updated_at: new Date().toISOString() }).select("path");
    if (error) return dbMessage(error.message);
    if (!data?.length) return NOT_SAVED;
    setSaved((cur) => ({ ...cur, [path]: values }));
    revalidateCatalog([path]);
    return null;
  }

  const groups = [...new Set(pages.map((p) => p.group))];
  const term = q.trim().toLowerCase();
  const shown = pages.filter((p) =>
    (!group || p.group === group) &&
    (!term || `${p.label} ${p.path}`.toLowerCase().includes(term)) &&
    (!missing || p.path === open || !saved?.[p.path]?.seo_title || !saved?.[p.path]?.seo_description));

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">Every page already has a built-in title and description. What you save here replaces it on the English page; empty a box to go back to the built-in text.</p>
      <div className="grid gap-3 rounded-md bg-white p-4 ring-1 ring-slate-200 sm:grid-cols-3">
        <label className="text-sm font-medium">Search<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Page name or address" className={adminField} /></label>
        <label className="text-sm font-medium">Section
          <select value={group} onChange={(e) => setGroup(e.target.value)} className={adminField}>
            <option value="">All sections</option>
            {groups.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium sm:pt-6"><input type="checkbox" checked={missing} onChange={(e) => setMissing(e.target.checked)} /> Only pages without my own title or description</label>
      </div>
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {saved === null ? <div className="h-64 animate-pulse rounded-md bg-slate-100" /> : groups.map((g) => {
        const list = shown.filter((p) => p.group === g);
        return list.length > 0 && (
          <section key={g}>
            <h2 className="mb-2 font-bold">{g} <span className="text-sm font-normal text-slate-500">({list.length})</span></h2>
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-md bg-white ring-1 ring-slate-200">
              {list.map((p) => (
                <li key={p.path}>
                  <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                    <div className="min-w-0 flex-1 basis-64 text-sm">
                      <p className="font-semibold">{p.label}</p>
                      <a href={p.path} target="_blank" className="text-xs text-slate-500 hover:underline">{p.path}</a>
                    </div>
                    <SeoBadges row={saved[p.path]} />
                    <button type="button" aria-expanded={open === p.path} onClick={() => setOpen(open === p.path ? null : p.path)} className="text-sm font-semibold text-brand-700 hover:underline">{open === p.path ? "Close" : "Edit"}</button>
                  </div>
                  {open === p.path && <SeoEditor saved={saved[p.path]} save={(v) => save(p.path, v)} onClose={() => setOpen(null)} path={p.path} usualTitle={p.title} usualDescription={p.description} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {saved !== null && shown.length === 0 && <p className="rounded-md bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">No pages match.</p>}
    </div>
  );
}
