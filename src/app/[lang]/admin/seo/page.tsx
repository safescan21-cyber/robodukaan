"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { adminButton, adminField, revalidateCatalog } from "@/lib/admin";
import { DEFAULT_GTM, ENGINE_PRESETS, SEO_LIMITS, cleanSeo, engineTag, gtmId, type SeoSettings } from "@/lib/seo-settings";

type Row = { key: number; name: string; custom: boolean; code: string };
let nextKey = 1;
const newRow = (name = "", code = ""): Row => ({ key: nextKey++, name, custom: !!name && !ENGINE_PRESETS.some((p) => p.name === name), code });

const DEFAULT_TITLE = "PCBDukaan – Industrial Spare Parts Shop & PCB Repair India";
const DEFAULT_DESC = "Buy industrial PCBs, SMPS, VFD drive boards, PLC modules and sensors with GST invoice and COD. Component-level PCB repair and 900+ drive & PLC error codes.";

// Admin → SEO settings: homepage title + description shown in Google, the verification codes of any search engine
// (one row each, added and removed with buttons) and the Google Tag Manager container.
export default function SeoAdmin() {
  const [x, setX] = useState<SeoSettings | null>(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await getSupabase().from("site_content").select("value").eq("key", "seo").maybeSingle();
    if (error) setMsg({ ok: false, text: error.message });
    const v = cleanSeo(data?.value ?? null);
    setX(v); setTitle(v.title); setDesc(v.description);
    setRows(v.engines.length ? v.engines.map((r) => newRow(r.name, r.code)) : [newRow("google-site-verification")]);
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const gtm = String(f.get("gtm") ?? "");
    if (gtm.trim() && !gtmId(gtm)) return setMsg({ ok: false, text: "Tag Manager id not recognised – it looks like GTM-XXXXXXX (or type off)." });
    const filled = rows.filter((r) => r.code.trim());
    const bad = filled.find((r) => !engineTag(r.name, r.code));
    if (bad) return setMsg({ ok: false, text: `“${bad.name || "custom"}” code not recognised – paste the code or the whole <meta name="…" content="…"> tag the search engine gives you.` });
    const raw = { title, description: desc, gtm, engines: filled.map((r) => engineTag(r.name, r.code)) };
    const value = cleanSeo(raw);
    const { error } = await getSupabase().from("site_content").upsert({ key: "seo", value, updated_at: new Date().toISOString() });
    if (error) return setMsg({ ok: false, text: error.message });
    revalidateCatalog();
    setMsg({ ok: true, text: "Saved – the website uses it within a few minutes. Google updates its results when it next visits (days to weeks)." });
    load();
  }

  if (!x) return <div className="h-64 animate-pulse rounded-md bg-slate-100" />;
  const shownTitle = title.trim() || DEFAULT_TITLE;
  const shownDesc = desc.trim() || DEFAULT_DESC;
  const count = (n: number, max: number, good: number) => (
    <span className={`text-xs ${n > max ? "text-red-600" : n >= good ? "text-emerald-700" : "text-slate-500"}`}>{n}/{max}</span>
  );
  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold">SEO settings</h1>
      <p className="text-sm text-slate-600">How your homepage appears in Google, and the codes that prove to any search engine that the site is yours. Leave a box empty to use the default. Product, category, repair and error-code pages already have their own titles and descriptions.</p>
      {msg && <p role="status" className={`rounded-md p-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}

      <div className="rounded-md bg-white p-4 ring-1 ring-slate-200">
        <p className="text-xs font-semibold uppercase text-slate-500">Preview in Google</p>
        <p className="mt-2 text-xs text-slate-600">pcbdukaan.com</p>
        <p className="text-lg leading-snug text-[#1a0dab]">{shownTitle.length > 60 ? shownTitle.slice(0, 60) + "…" : shownTitle}</p>
        <p className="text-sm text-slate-700">{shownDesc.length > 160 ? shownDesc.slice(0, 160) + "…" : shownDesc}</p>
      </div>

      <form onSubmit={save} className="space-y-4 rounded-md bg-white p-4 ring-1 ring-slate-200">
        <h2 className="font-semibold">Homepage in Google</h2>
        <label className="block text-sm font-medium">
          <span className="flex justify-between">Title {count(title.length, SEO_LIMITS.title, 40)}</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={SEO_LIMITS.title} placeholder={DEFAULT_TITLE} className={adminField} />
          <span className="mt-1 block text-xs font-normal text-slate-500">40–60 characters. Start with what you sell, e.g. “Industrial PCB, SMPS & VFD spares – PCB repair | PCBDukaan”.</span>
        </label>
        <label className="block text-sm font-medium">
          <span className="flex justify-between">Description {count(desc.length, SEO_LIMITS.description, 120)}</span>
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={SEO_LIMITS.description} rows={3} placeholder={DEFAULT_DESC} className={adminField} />
          <span className="mt-1 block text-xs font-normal text-slate-500">120–160 characters. Say what a customer gets: products, repair, delivery, GST invoice, COD. Only promises you really keep.</span>
        </label>

        <h2 className="pt-2 font-semibold">Search engines – verification codes</h2>
        <p className="text-xs text-slate-500">Each search engine’s webmaster tool asks you to prove the site is yours with an “HTML tag”. Pick the engine, paste the code (or the whole &lt;meta …&gt; tag) and save. Remove a row to take that tag off the site. Google is already verified with a file, so Google only needs a row for a new owner or property.</p>
        <ul className="space-y-3">
          {rows.map((r) => {
            const preset = ENGINE_PRESETS.find((p) => p.name === r.name);
            const set = (patch: Partial<Row>) => setRows((all) => all.map((x) => (x.key === r.key ? { ...x, ...patch } : x)));
            return (
              <li key={r.key} className="rounded-md bg-slate-50 p-3 ring-1 ring-slate-200">
                <div className="grid gap-2 sm:grid-cols-[14rem_1fr_auto] sm:items-start">
                  <select aria-label="Search engine" value={r.custom ? "__custom" : r.name} className={adminField}
                    onChange={(e) => set(e.target.value === "__custom" ? { custom: true, name: "" } : { custom: false, name: e.target.value })}>
                    <option value="">Choose…</option>
                    {ENGINE_PRESETS.map((p) => <option key={p.name} value={p.name}>{p.label}</option>)}
                    <option value="__custom">Other (custom meta name)</option>
                  </select>
                  <input aria-label="Verification code" value={r.code} onChange={(e) => set({ code: e.target.value })}
                    placeholder='code, or <meta name="…" content="…">' className={adminField} />
                  <button type="button" onClick={() => setRows((all) => all.filter((x) => x.key !== r.key))}
                    className="mt-1 rounded-md px-3 py-2 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50">Remove</button>
                </div>
                {r.custom && (
                  <input aria-label="Meta name" value={r.name} onChange={(e) => set({ name: e.target.value })}
                    placeholder="meta name, e.g. yandex-verification" className={`${adminField} sm:max-w-sm`} />
                )}
                {preset && <p className="mt-1 text-xs text-slate-500">Where to find it: {preset.where}</p>}
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={() => setRows((all) => [...all, newRow()])}
          className="rounded-md px-3 py-2 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-50">+ Add search engine</button>

        <h2 className="pt-2 font-semibold">Google Tag Manager</h2>
        <label className="block text-sm font-medium">Container id
          <input name="gtm" defaultValue={x.gtm} placeholder={`${DEFAULT_GTM} (in use when empty)`} className={adminField} />
          <span className="mt-1 block text-xs font-normal text-slate-500">Paste the GTM-… id or Google’s whole snippet. Empty = {DEFAULT_GTM}. Type <b>off</b> to switch Tag Manager off. Add Google Analytics 4, Ads conversion tags etc. inside Tag Manager (tagmanager.google.com) – no website change needed. Not loaded on the admin pages.</span>
        </label>
        <button className={adminButton}>Save</button>
      </form>
    </div>
  );
}
