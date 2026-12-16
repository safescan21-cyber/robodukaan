"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { revalidateCatalog } from "@/lib/admin";
import { VisitorAnalytics } from "./Analytics";

type Live = {
  online: number; online_logged_in: number; today_visitors: number; today_product_views: number;
  people: { name: string | null; email: string | null; phone: string | null; marketing_ok: boolean; path: string; product: string | null; last_seen: string }[];
  pages: { path: string; visitors: number }[];
  top_products_today: { name: string; slug: string; views: number }[];
};

// Admin → Visitors: who is on the website right now (refreshes every 30 seconds).
export default function VisitorsPage() {
  const [live, setLive] = useState<Live | null>(null);
  const [error, setError] = useState<string | null>(null);
  type Counter = { show: boolean; total: number; today: number; counted: number; baseline: number; baseline_note: string | null; since: string | null };
  const [counter, setCounter] = useState<Counter | null>(null);
  const [saving, setSaving] = useState(false);
  const loadCounter = useCallback(async () => {
    const { data } = await getSupabase().rpc("public_visit_stats");
    if (data) setCounter(data as Counter);
  }, []);
  // Merge into the saved settings so the starting number and its note are kept.
  async function saveCounter(change: Record<string, unknown>) {
    setSaving(true);
    const sb = getSupabase();
    const { data } = await sb.from("site_content").select("value").eq("key", "visitor_counter").maybeSingle();
    const { error } = await sb.from("site_content").upsert({ key: "visitor_counter", value: { ...((data?.value as object) ?? {}), ...change }, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) return setError(error.message);
    revalidateCatalog();
    loadCounter();
  }
  async function saveBaseline(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const n = Math.max(0, Math.floor(Number(f.get("baseline")) || 0));
    await saveCounter({ baseline: n, baseline_note: String(f.get("note") ?? "").trim().slice(0, 160) });
  }
  async function toggleCounter() {
    if (!counter) return;
    setSaving(true);
    const sb = getSupabase();
    const { data: cur } = await sb.from("site_content").select("value").eq("key", "visitor_counter").maybeSingle();
    const { error } = await sb.from("site_content").upsert({ key: "visitor_counter", value: { ...((cur?.value as object) ?? {}), show: !counter.show }, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) return setError(error.message);
    revalidateCatalog();
    loadCounter();
  }
  const load = useCallback(async () => {
    const { data, error } = await getSupabase().rpc("admin_live_visitors");
    setError(error ? (/admin_live_visitors|function/.test(error.message) ? "Run database update 020 first." : error.message) : null);
    if (data) setLive(data as Live);
  }, []);
  useEffect(() => {
    const first = setTimeout(() => { load(); loadCounter(); }, 0);
    const t = setInterval(load, 30_000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [load, loadCounter]);

  const card = (label: string, value: number | string, hint?: string) => (
    <div className="rounded-md bg-white p-4 ring-1 ring-slate-200"><p className="text-xs uppercase text-slate-500">{label}</p><p className="text-2xl font-bold">{value}</p>{hint && <p className="text-xs text-slate-500">{hint}</p>}</div>
  );
  return (
    <div className="max-w-6xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Visitors <span className="ms-1 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500 align-middle" aria-hidden="true" /></h1>
        <div className="flex gap-4 text-sm font-semibold">
          <a href="#analytics" className="text-brand-700 hover:underline">Analytics: location, sources, pages ↓</a>
          <Link href="/admin/interested" className="text-brand-700 hover:underline">Interested customers →</Link>
        </div>
      </div>
      <p className="text-sm text-slate-600">Live view – updates every 30 seconds. Admins are not counted. Visitors who are not logged in are anonymous.</p>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      <section id="visitor-counter" className={`scroll-mt-24 flex flex-wrap items-center justify-between gap-3 rounded-md p-4 ring-1 ${counter?.show === false ? "bg-slate-100 ring-slate-300" : "bg-emerald-50 ring-emerald-200"}`}>
        <div>
          <p className="font-semibold">{counter ? (counter.show ? "👀 Public visitor counter is ON" : "Public visitor counter is OFF") : "Public visitor counter"}</p>
          <p className="text-sm text-slate-600">{counter
            ? <>Shows “<b>{counter.total.toLocaleString("en-IN")}</b> visitors · online now” at the top of every page and in the footer. Counting started {counter.since ? new Date(counter.since).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "with the first visit"}; {counter.today.toLocaleString("en-IN")} today. Each visitor session counts once; admins and bots are not counted.</>
            : "Needs database update 030 (it installs itself within a few minutes)."}</p>
        </div>
        {counter && (
          <form onSubmit={saveBaseline} className="flex w-full flex-wrap items-end gap-2 border-t border-black/5 pt-3 text-sm">
            <label className="font-medium">Real visitors before {counter.since ? new Date(counter.since).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "counting started"}
              <input name="baseline" type="number" min={0} defaultValue={counter.baseline} className="mt-1 block w-32 rounded border border-slate-300 px-2 py-1.5" />
            </label>
            <label className="min-w-[14rem] flex-1 font-medium">Where the number comes from
              <input name="note" defaultValue={counter.baseline_note ?? ""} maxLength={160} placeholder="e.g. Google Search Console clicks, 3 months" className="mt-1 block w-full rounded border border-slate-300 px-2 py-1.5" />
            </label>
            <button disabled={saving} className="rounded-md bg-brand-600 px-4 py-2 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">Save</button>
            <p className="w-full text-xs text-slate-500">Only real numbers (Search Console clicks, analytics, server logs). Total shown = this number + {counter.counted.toLocaleString("en-IN")} counted since then.</p>
          </form>
        )}
        {counter && <button disabled={saving} onClick={toggleCounter} className={`rounded-md px-4 py-2 text-sm font-bold text-white disabled:opacity-60 ${counter.show ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>{saving ? "Saving…" : counter.show ? "Hide counter" : "Show counter"}</button>}
      </section>
      {!live && !error && <div className="h-40 animate-pulse rounded-md bg-slate-100" />}
      {live && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {card("On the site now", live.online, "active in the last 3 min")}
            {card("Logged in now", live.online_logged_in)}
            {card("Visitors today", live.today_visitors, "browser sessions")}
            {card("Product views today", live.today_product_views)}
          </div>
          <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
            <h2 className="font-bold">Logged-in customers on the site now</h2>
            {live.people.length === 0 ? <p className="mt-2 text-sm text-slate-500">None right now.</p> : (
              <ul className="mt-2 divide-y divide-slate-100 text-sm">
                {live.people.map((p, i) => (
                  <li key={i} className="py-2">
                    <p className="font-medium">{p.name || "—"} <span className="text-slate-500">{p.email}</span> {p.marketing_ok && <span className="ms-1 rounded bg-emerald-100 px-1.5 text-xs text-emerald-800">offers OK</span>}</p>
                    <p className="text-xs text-slate-500">Looking at: {p.product ? <b>{p.product}</b> : p.path}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
              <h2 className="font-bold">Pages open now</h2>
              {live.pages.length === 0 ? <p className="mt-2 text-sm text-slate-500">Nobody on the site right now.</p> : (
                <ul className="mt-2 space-y-1 text-sm">{live.pages.map((p) => <li key={p.path} className="flex justify-between gap-2"><span className="truncate font-mono text-xs">{p.path}</span><b>{p.visitors}</b></li>)}</ul>
              )}
            </section>
            <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
              <h2 className="font-bold">Most viewed products (24 h)</h2>
              {live.top_products_today.length === 0 ? <p className="mt-2 text-sm text-slate-500">No product views yet.</p> : (
                <ul className="mt-2 space-y-1 text-sm">{live.top_products_today.map((p) => <li key={p.slug} className="flex justify-between gap-2"><a href={`/products/${p.slug}`} target="_blank" rel="noopener noreferrer" className="truncate text-brand-700 hover:underline">{p.name}</a><b>{p.views}</b></li>)}</ul>
              )}
            </section>
          </div>
        </>
      )}
      <VisitorAnalytics />
    </div>
  );
}
