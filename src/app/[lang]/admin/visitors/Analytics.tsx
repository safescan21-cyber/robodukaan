"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";

// Admin → Visitors → Analytics: where visitors come from (country / state / city), how they found the
// shop, their devices, the pages they open and each visitor's path through the site.
// Data from database update 036 (log_visit / admin_visitor_analytics). IP addresses are never stored.

type N = { name: string; n: number };
type Visit = {
  id: string; first_seen: string; last_seen: string; city: string | null; region: string | null; country: string | null; country_name: string | null;
  source: string | null; referrer: string | null; campaign: string; device: string | null; browser: string | null; os: string | null;
  landing: string | null; pages: number; human: boolean | null; name: string | null; email: string | null; path: { p: string; t: string }[];
};
type Bots = {
  updated: string | null; total: number; blocked: number;
  categories: N[];
  bots: { bot: string; category: string; hits: number; pages: number; blocked: number; last_seen: string | null; last_path: string | null }[];
  daily: { day: string; hits: number }[];
};
type Data = {
  from: string;
  totals: { visitors: number; page_views: number; logged_in: number; avg_pages: number; avg_seconds: number; bounce_pct: number; countries: number; cities: number; people?: number; no_interaction?: number };
  daily: { day: string; visitors: number; page_views: number }[];
  countries: { code: string | null; name: string | null; n: number }[];
  regions: { name: string; country: string | null; n: number }[];
  cities: { name: string; region: string | null; country: string | null; n: number }[];
  sources: N[]; referrers: N[]; campaigns: N[]; devices: N[]; browsers: N[]; os: N[];
  pages: { path: string; views: number; visitors: number }[];
  landing: { path: string; n: number }[];
  hours: { hour: number; n: number }[];
  online: { city: string | null; region: string | null; country: string | null; source: string | null; device: string | null; human?: boolean | null; path: string; pages: number | null; since: string | null; last_seen: string; name: string | null }[];
  recent: Visit[];
};

const RANGES = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 365, label: "1 year" },
];

const flag = (cc: string | null) =>
  cc && /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "🌐";

function duration(sec: number) {
  if (!sec || sec < 1) return "—";
  if (sec < 60) return `${Math.round(sec)} s`;
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m} min ${Math.round(sec % 60)} s`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

const place = (v: { city: string | null; region: string | null; country: string | null }) =>
  [v.city, v.region].filter(Boolean).join(", ") || (v.country ? "" : "Unknown");

const time = (s: string) => new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const DEVICE_ICON: Record<string, string> = { Mobile: "📱", Desktop: "💻", Tablet: "📟" };

const BOT_ICON: Record<string, string> = {
  "Search engine": "🔎", "AI bot": "🤖", "SEO tool": "📈", "Link preview": "🔗", Monitoring: "🩺", Scanner: "🛡️", "Script / tool": "⚙️", "Other bot": "👾",
};

// 👤 = scrolled, tapped, clicked or typed. ❔ = only loaded pages: a bot, or a person who left at once.
function Who({ human }: { human: boolean | null | undefined }) {
  return human
    ? <span className="whitespace-nowrap rounded bg-emerald-100 px-1.5 text-[11px] font-semibold text-emerald-800" title="Scrolled, tapped, clicked or typed – a real person">👤 Person</span>
    : <span className="whitespace-nowrap rounded bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-600" title="Only loaded the page, no scroll/tap/click yet – a bot, or a person who left at once">❔ No interaction</span>;
}

function Bars({ title, rows, total, empty = "No data yet." }: { title: string; rows: { label: React.ReactNode; n: number; key: string; hint?: string }[]; total: number; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
      <h3 className="font-bold">{title}</h3>
      {rows.length === 0 ? <p className="mt-2 text-sm text-slate-500">{empty}</p> : (
        <ul className="mt-2 space-y-1.5 text-sm">
          {rows.map((r) => (
            <li key={r.key} className="relative overflow-hidden rounded px-2 py-1" title={r.hint}>
              <span className="absolute inset-y-0 start-0 bg-brand-100" style={{ width: `${(r.n / max) * 100}%` }} aria-hidden="true" />
              <span className="relative flex justify-between gap-2">
                <span className="truncate">{r.label}</span>
                <span className="shrink-0 tabular-nums"><b>{r.n.toLocaleString("en-IN")}</b> <span className="text-xs text-slate-500">{total ? `${Math.round((r.n / total) * 100)}%` : ""}</span></span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function csv(rows: Visit[]) {
  const head = ["Started", "Last seen", "Person or bot", "City", "State", "Country", "Source", "Came from", "Campaign", "Device", "Browser", "OS", "Landing page", "Pages", "Time on site (s)", "Customer", "Email", "Pages visited"];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = rows.map((v) => [
    v.first_seen, v.last_seen, v.human ? "Person (interacted)" : "No interaction", v.city, v.region, v.country_name ?? v.country, v.source, v.referrer, v.campaign, v.device, v.browser, v.os, v.landing, v.pages,
    Math.round((new Date(v.last_seen).getTime() - new Date(v.first_seen).getTime()) / 1000), v.name, v.email, v.path.map((p) => p.p).join(" → "),
  ].map(esc).join(","));
  const blob = new Blob([[head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `pcbdukaan-visitors-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function VisitorAnalytics() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [who, setWho] = useState<"all" | "people" | "none">("all");
  const [bots, setBots] = useState<Bots | null>(null);

  const load = useCallback(async (d: number) => {
    setLoading(true);
    const sb = getSupabase();
    const [{ data, error }, b] = await Promise.all([
      sb.rpc("admin_visitor_analytics", { p_days: d }),
      sb.rpc("admin_bot_analytics", { p_days: d }),
    ]);
    setLoading(false);
    setBots(b.error ? null : (b.data as Bots));
    setError(error ? (/admin_visitor_analytics|function/.test(error.message) ? "Visitor analytics is being installed (database update 036) – it appears within a few minutes." : error.message) : null);
    if (data) setData(data as Data);
  }, []);

  useEffect(() => {
    const first = setTimeout(() => load(days), 0);
    const t = setInterval(() => load(days), 60_000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, [days, load]);

  const t = data?.totals;
  const card = (label: string, value: React.ReactNode, hint?: string) => (
    <div className="rounded-md bg-white p-3 ring-1 ring-slate-200"><p className="text-xs uppercase text-slate-500">{label}</p><p className="text-xl font-bold tabular-nums">{value}</p>{hint && <p className="text-[11px] text-slate-500">{hint}</p>}</div>
  );
  const maxDay = Math.max(1, ...(data?.daily ?? []).map((d) => d.page_views || d.visitors));
  const maxHour = Math.max(1, ...(data?.hours ?? []).map((h) => h.n));
  const q = filter.trim().toLowerCase();
  const recent = (data?.recent ?? []).filter((v) => (who === "all" || (who === "people") === !!v.human)).filter((v) => !q || [v.city, v.region, v.country_name, v.source, v.referrer, v.device, v.browser, v.landing, v.name, v.email, ...v.path.map((p) => p.p)]
    .some((x) => x?.toLowerCase().includes(q)));

  return (
    <section id="analytics" className="scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-6">
        <h2 className="text-xl font-bold">📊 Visitor analytics</h2>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Period">
          {RANGES.map((r) => (
            <button key={r.days} onClick={() => setDays(r.days)} aria-pressed={days === r.days}
              className={`rounded-full px-3 py-1 text-sm font-semibold ring-1 ${days === r.days ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-50"}`}>{r.label}</button>
          ))}
        </div>
      </div>
      <p className="text-sm text-slate-600">Location is worked out from each visitor’s internet address (city-level, usually right for the city or nearest big town; mobile data can show the operator’s city). The address itself is not saved. Admins and bots are not counted. Updates every minute.{loading && " Loading…"}</p>
      {error && <p className="rounded bg-amber-50 p-3 text-sm text-amber-800" role="alert">{error}</p>}
      {!data && !error && <div className="h-48 animate-pulse rounded-md bg-slate-100" />}
      {data && t && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {card("Visitors", t.visitors.toLocaleString("en-IN"), `${t.logged_in} logged in`)}
            {card("Page views", t.page_views.toLocaleString("en-IN"))}
            {card("Pages per visit", t.avg_pages)}
            {card("Avg. time on site", duration(t.avg_seconds))}
            {card("Left after 1 page", `${t.bounce_pct}%`, "bounce rate")}
            {card("👤 Real people", t.people ?? "—", "scrolled, tapped or clicked")}
            {card("❔ No interaction", t.no_interaction ?? "—", "bots or quick exits")}
            {card("🤖 Bot requests", bots ? bots.total.toLocaleString("en-IN") : "—", bots ? `${bots.blocked.toLocaleString("en-IN")} blocked` : "crawlers, see below")}
            {card("Countries / cities", `${t.countries} / ${t.cities}`)}
          </div>

          {data.daily.length > 1 && (
            <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
              <h3 className="font-bold">Visitors per day <span className="text-sm font-normal text-slate-500">· <span className="inline-block h-2 w-3 rounded-sm bg-brand-600 align-middle" /> visitors <span className="ms-2 inline-block h-2 w-3 rounded-sm bg-brand-200 align-middle" /> page views</span></h3>
              <div className="mt-3 flex h-40 items-end gap-px overflow-x-auto" role="img" aria-label="Visitors per day chart">
                {data.daily.map((d) => (
                  <div key={d.day} className="group relative flex h-full min-w-[6px] flex-1 items-end" title={`${new Date(d.day).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}: ${d.visitors} visitors, ${d.page_views} page views`}>
                    <div className="absolute bottom-0 w-full rounded-t-sm bg-brand-200" style={{ height: `${(d.page_views / maxDay) * 100}%` }} />
                    <div className="relative w-full rounded-t-sm bg-brand-600" style={{ height: `${(d.visitors / maxDay) * 100}%` }} />
                  </div>
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                <span>{new Date(data.daily[0].day).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                <span>{new Date(data.daily[data.daily.length - 1].day).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
              </div>
            </section>
          )}

          <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
            <h3 className="font-bold">On the site now <span className="ms-1 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500 align-middle" aria-hidden="true" /></h3>
            {data.online.length === 0 ? <p className="mt-2 text-sm text-slate-500">Nobody right now.</p> : (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-xs uppercase text-slate-500"><tr><th className="py-1 pe-3">Where</th><th className="pe-3">Who</th><th className="pe-3">From</th><th className="pe-3">Device</th><th className="pe-3">Page now</th><th className="pe-3">Pages</th><th>On site</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.online.map((v, i) => (
                      <tr key={i}>
                        <td className="py-1.5 pe-3">{flag(v.country)} {place(v) || v.country} {v.name && <span className="ms-1 rounded bg-brand-50 px-1.5 text-xs text-brand-800">{v.name}</span>}</td>
                        <td className="pe-3"><Who human={v.human} /></td>
                        <td className="pe-3">{v.source ?? "—"}</td>
                        <td className="pe-3">{v.device ? `${DEVICE_ICON[v.device] ?? ""} ${v.device}` : "—"}</td>
                        <td className="max-w-[16rem] truncate pe-3 font-mono text-xs"><a href={v.path} target="_blank" rel="noopener noreferrer" className="hover:underline">{v.path}</a></td>
                        <td className="pe-3 tabular-nums">{v.pages ?? "—"}</td>
                        <td className="tabular-nums">{v.since ? duration((new Date(v.last_seen).getTime() - new Date(v.since).getTime()) / 1000) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="grid gap-4 md:grid-cols-3">
            <Bars title="🌍 Countries" total={t.visitors} rows={data.countries.map((c) => ({ key: c.code ?? "?", label: <>{flag(c.code)} {c.name ?? c.code ?? "Unknown"}</>, n: c.n }))} />
            <Bars title="🗺️ States / regions" total={t.visitors} rows={data.regions.map((r) => ({ key: `${r.name}-${r.country}`, label: <>{r.country !== "IN" && flag(r.country)} {r.name}</>, n: r.n }))} />
            <Bars title="🏙️ Cities" total={t.visitors} rows={data.cities.map((c) => ({ key: `${c.name}-${c.region}-${c.country}`, label: <>{c.country !== "IN" && flag(c.country)} {c.name}{c.region ? <span className="text-xs text-slate-500">, {c.region}</span> : null}</>, n: c.n }))} />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Bars title="🔎 How they found you" total={t.visitors} rows={data.sources.map((s) => ({ key: s.name, label: s.name, n: s.n }))} />
            <Bars title="🔗 Websites that sent visitors" total={t.visitors} empty="No other websites yet." rows={data.referrers.map((s) => ({ key: s.name, label: s.name, n: s.n }))} />
            <Bars title="📣 Campaigns (utm tags)" total={t.visitors} empty="No tagged links yet. Add ?utm_source=whatsapp&utm_campaign=diwali to links you share." rows={data.campaigns.map((s) => ({ key: s.name, label: s.name, n: s.n }))} />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Bars title="📱 Devices" total={t.visitors} rows={data.devices.map((s) => ({ key: s.name, label: `${DEVICE_ICON[s.name] ?? ""} ${s.name}`, n: s.n }))} />
            <Bars title="🌐 Browsers" total={t.visitors} rows={data.browsers.map((s) => ({ key: s.name, label: s.name, n: s.n }))} />
            <Bars title="💽 Operating systems" total={t.visitors} rows={data.os.map((s) => ({ key: s.name, label: s.name, n: s.n }))} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
              <h3 className="font-bold">📄 Most viewed pages</h3>
              {data.pages.length === 0 ? <p className="mt-2 text-sm text-slate-500">No data yet.</p> : (
                <table className="mt-2 w-full text-sm">
                  <thead className="text-left text-xs uppercase text-slate-500"><tr><th className="py-1">Page</th><th className="text-right">Views</th><th className="text-right">Visitors</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.pages.map((p) => (
                      <tr key={p.path}><td className="max-w-[18rem] truncate py-1 font-mono text-xs"><a href={p.path} target="_blank" rel="noopener noreferrer" className="hover:underline">{p.path}</a></td><td className="text-right tabular-nums">{p.views}</td><td className="text-right tabular-nums">{p.visitors}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
            <div className="space-y-4">
              <Bars title="🚪 First page of the visit (landing page)" total={t.visitors} rows={data.landing.map((p) => ({ key: p.path, label: <span className="font-mono text-xs">{p.path}</span>, n: p.n }))} />
              <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
                <h3 className="font-bold">🕒 Time of day (India time)</h3>
                <div className="mt-3 flex h-24 items-end gap-0.5" role="img" aria-label="Visitors by hour of day">
                  {data.hours.map((h) => (
                    <div key={h.hour} className="flex-1 rounded-t-sm bg-accent-500/80" style={{ height: `${Math.max(2, (h.n / maxHour) * 100)}%` }} title={`${h.hour}:00–${h.hour}:59 → ${h.n} visitors`} />
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-[11px] text-slate-500"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>11 PM</span></div>
              </section>
            </div>
          </div>

          <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">👣 Recent visitors <span className="text-sm font-normal text-slate-500">(latest {data.recent.length}) – click a row to see the pages they opened</span></h3>
              <div className="flex gap-2">
                <select value={who} onChange={(e) => setWho(e.target.value as typeof who)} className="rounded border border-slate-300 px-2 py-1 text-sm" aria-label="Person or bot">
                  <option value="all">Everyone</option>
                  <option value="people">👤 People only</option>
                  <option value="none">❔ No interaction</option>
                </select>
                <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter: city, source, page…" className="w-52 rounded border border-slate-300 px-2 py-1 text-sm" aria-label="Filter visitors" />
                <button onClick={() => csv(recent)} className="rounded-md bg-slate-800 px-3 py-1 text-sm font-semibold text-white hover:bg-slate-900">⬇ Excel / CSV</button>
              </div>
            </div>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase text-slate-500">
                  <tr><th className="py-1 pe-3">When</th><th className="pe-3">Where</th><th className="pe-3">Who</th><th className="pe-3">From</th><th className="pe-3">Device</th><th className="pe-3">First page</th><th className="pe-3 text-right">Pages</th><th className="text-right">Time</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recent.map((v) => {
                    const sec = (new Date(v.last_seen).getTime() - new Date(v.first_seen).getTime()) / 1000;
                    return (
                      <Fragment key={v.id}>
                        <tr onClick={() => setOpen(open === v.id ? null : v.id)} className="cursor-pointer hover:bg-slate-50" aria-expanded={open === v.id}>
                          <td className="whitespace-nowrap py-1.5 pe-3 text-xs text-slate-600">{time(v.first_seen)}</td>
                          <td className="pe-3">{flag(v.country)} {place(v) || v.country_name || "Unknown"} {v.name && <span className="ms-1 rounded bg-brand-50 px-1.5 text-xs text-brand-800">{v.name}</span>}</td>
                          <td className="pe-3"><Who human={v.human} /></td>
                          <td className="pe-3">{v.source ?? "—"}{v.campaign && <span className="block text-[11px] text-slate-500">{v.campaign}</span>}</td>
                          <td className="whitespace-nowrap pe-3 text-xs">{DEVICE_ICON[v.device ?? ""] ?? ""} {v.browser} · {v.os}</td>
                          <td className="max-w-[14rem] truncate pe-3 font-mono text-xs">{v.landing}</td>
                          <td className="pe-3 text-right tabular-nums">{v.pages}</td>
                          <td className="whitespace-nowrap text-right tabular-nums text-xs">{duration(sec)}</td>
                        </tr>
                        {open === v.id && (
                          <tr className="bg-slate-50">
                            <td colSpan={8} className="px-3 py-2">
                              <p className="text-xs text-slate-600">
                                {v.country_name && <>{flag(v.country)} {[v.city, v.region, v.country_name].filter(Boolean).join(", ")} · </>}
                                {v.referrer ? <>came from <b>{v.referrer}</b> · </> : null}
                                {v.device} · {v.browser} on {v.os}{v.email && <> · <a href={`mailto:${v.email}`} className="text-brand-700 hover:underline">{v.email}</a></>}
                              </p>
                              <ol className="mt-1 space-y-0.5 text-xs">
                                {v.path.map((p, i) => (
                                  <li key={i} className="flex gap-2"><span className="w-12 shrink-0 tabular-nums text-slate-500">{new Date(p.t).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span><a href={p.p} target="_blank" rel="noopener noreferrer" className="truncate font-mono hover:underline">{p.p}</a></li>
                                ))}
                              </ol>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                  {recent.length === 0 && <tr><td colSpan={8} className="py-3 text-center text-slate-500">No visits in this period yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
          <section id="bots" className="scroll-mt-24 rounded-md bg-white p-4 ring-1 ring-slate-200">
            <h3 className="font-bold">🤖 Bots &amp; crawlers <span className="text-sm font-normal text-slate-500">– programs, not people. They don’t appear in the visitor numbers above.</span></h3>
            {!bots ? <p className="mt-2 text-sm text-slate-500">Being installed (database update 037) – appears within a few minutes.</p> : bots.bots.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No bot visits recorded yet – the server adds them up every 5 minutes.</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-slate-600">
                  <b>{bots.total.toLocaleString("en-IN")}</b> requests from bots in this period
                  {bots.blocked > 0 && <> · <b>{bots.blocked.toLocaleString("en-IN")}</b> blocked (bad SEO scrapers get “403 Forbidden”)</>}
                  {bots.updated && <> · last one {time(bots.updated)}</>}.
                  Search-engine and AI bots are good – they put your products in Google and in AI answers.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {bots.categories.map((c) => (
                    <span key={c.name} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{BOT_ICON[c.name] ?? "👾"} {c.name}: <b>{c.n.toLocaleString("en-IN")}</b></span>
                  ))}
                </div>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-xs uppercase text-slate-500">
                      <tr><th className="py-1 pe-3">Bot</th><th className="pe-3">Type</th><th className="pe-3 text-right">Requests</th><th className="pe-3 text-right">Pages</th><th className="pe-3 text-right">Blocked</th><th className="pe-3">Last seen</th><th>Last page</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bots.bots.map((b) => (
                        <tr key={b.bot}>
                          <td className="py-1.5 pe-3 font-medium">{BOT_ICON[b.category] ?? "👾"} {b.bot}</td>
                          <td className="pe-3 text-xs text-slate-600">{b.category}</td>
                          <td className="pe-3 text-right tabular-nums">{b.hits.toLocaleString("en-IN")}</td>
                          <td className="pe-3 text-right tabular-nums">{b.pages.toLocaleString("en-IN")}</td>
                          <td className={`pe-3 text-right tabular-nums ${b.blocked ? "font-semibold text-red-700" : "text-slate-400"}`}>{b.blocked ? b.blocked.toLocaleString("en-IN") : "–"}</td>
                          <td className="whitespace-nowrap pe-3 text-xs text-slate-600">{b.last_seen ? time(b.last_seen) : "—"}</td>
                          <td className="max-w-[16rem] truncate font-mono text-xs">{b.last_path}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">Names come from what each bot calls itself. No IP addresses are kept.</p>
              </>
            )}
          </section>
          <p className="text-[11px] text-slate-500">Locations: Cloudflare and <a href="https://db-ip.com" target="_blank" rel="noopener" className="underline">IP Geolocation by DB-IP</a> (CC BY 4.0).</p>
        </>
      )}
    </section>
  );
}
