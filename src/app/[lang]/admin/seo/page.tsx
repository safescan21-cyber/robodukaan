"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { adminButton, adminField, revalidateCatalog } from "@/lib/admin";
import { DEFAULT_GTM, SEO_LIMITS, cleanSeo, gtmId, verificationCode, type SeoSettings } from "@/lib/seo-settings";

const DEFAULT_TITLE = "PCBDukaan – Industrial Spare Parts Shop & PCB Repair India";
const DEFAULT_DESC = "Buy industrial PCBs, SMPS, VFD drive boards, PLC modules and sensors with GST invoice and COD. Component-level PCB repair and 900+ drive & PLC error codes.";

// Admin → SEO settings: homepage title + description shown in Google, and the Search Console / Bing codes.
export default function SeoAdmin() {
  const [x, setX] = useState<SeoSettings | null>(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await getSupabase().from("site_content").select("value").eq("key", "seo").maybeSingle();
    if (error) setMsg({ ok: false, text: error.message });
    const v = cleanSeo(data?.value ?? null);
    setX(v); setTitle(v.title); setDesc(v.description);
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const raw = { title, description: desc, google: String(f.get("google") ?? ""), bing: String(f.get("bing") ?? ""), gtm: String(f.get("gtm") ?? "") };
    if (raw.gtm.trim() && !gtmId(raw.gtm)) return setMsg({ ok: false, text: "Tag Manager id not recognised – it looks like GTM-XXXXXXX (or type off)." });
    if (raw.google.trim() && !verificationCode(raw.google)) return setMsg({ ok: false, text: "Google code not recognised – paste the code or the whole <meta …> tag from Search Console." });
    if (raw.bing.trim() && !verificationCode(raw.bing)) return setMsg({ ok: false, text: "Bing code not recognised – paste the code or the whole <meta …> tag from Bing Webmaster Tools." });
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
      <p className="text-sm text-slate-600">How your homepage appears in Google, and the codes that prove to Google and Bing that the site is yours. Leave a box empty to use the default. Product, category, repair and error-code pages already have their own titles and descriptions.</p>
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

        <h2 className="pt-2 font-semibold">Verification codes</h2>
        <label className="block text-sm font-medium">Google Search Console
          <input name="google" defaultValue={x.google} placeholder='abc123… or <meta name="google-site-verification" content="…">' className={adminField} />
          <span className="mt-1 block text-xs font-normal text-slate-500">Search Console → Settings → Ownership verification → HTML tag. Your site is already verified with a file, so this is only needed for a new owner or a new property.</span>
        </label>
        <label className="block text-sm font-medium">Bing Webmaster Tools
          <input name="bing" defaultValue={x.bing} placeholder='ABC123… or <meta name="msvalidate.01" content="…">' className={adminField} />
          <span className="mt-1 block text-xs font-normal text-slate-500">bing.com/webmasters → Add site → HTML Meta Tag. (Or use “Import from Google Search Console” there – no code needed.)</span>
        </label>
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
