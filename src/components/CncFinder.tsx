"use client";

import { useMemo, useState } from "react";
import Link, { useRouter } from "@/i18n/client";
import type { FinderItem } from "@/lib/cnc-machines";
import { MachineArt, MachineImage, type MachinePhoto } from "./MachineArt";

const TYPES: [string, string][] = [["", "All types"], ["vmc", "VMC"], ["hmc", "HMC"], ["5axis", "5-axis"], ["drill-tap", "Drill-tap"], ["turning", "Turning / lathe"], ["vtl", "VTL"]];
const typeLabel = (t: string) => TYPES.find(([v]) => v === t)?.[1] ?? t;
const PAGE = 30;

type Maker = { slug: string; name: string; count: number };

// Search, filter and pick up to 4 machines to compare.
export function CncFinder({ items, makers, photos = {} }: { items: FinderItem[]; makers: Maker[]; photos?: Record<string, MachinePhoto> }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [maker, setMaker] = useState("");
  const [minX, setMinX] = useState("");
  const [minRpm, setMinRpm] = useState("");
  const [sort, setSort] = useState("maker");
  const [picked, setPicked] = useState<string[]>([]);
  const [limit, setLimit] = useState(PAGE);

  // Every filter change starts the list from the top again.
  const set = (fn: (v: string) => void) => (v: string) => { fn(v); setLimit(PAGE); };
  const typeCount = useMemo(() => {
    const c: Record<string, number> = { "": items.length };
    for (const m of items) c[m.t] = (c[m.t] ?? 0) + 1;
    return c;
  }, [items]);

  const list = useMemo(() => {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean);
    const r = items.filter((m) =>
      (!type || m.t === type) && (!maker || m.mk === maker) &&
      (!minX || (m.x ?? 0) >= Number(minX)) && (!minRpm || (m.rpm ?? 0) >= Number(minRpm)) &&
      w.every((x) => `${m.mn} ${m.md} ${m.sr} ${m.taper}`.toLowerCase().includes(x)));
    const by: Record<string, (a: FinderItem, b: FinderItem) => number> = {
      maker: (a, b) => a.mn.localeCompare(b.mn) || a.md.localeCompare(b.md, undefined, { numeric: true }),
      x: (a, b) => (b.x ?? 0) - (a.x ?? 0),
      rpm: (a, b) => (b.rpm ?? 0) - (a.rpm ?? 0),
      tools: (a, b) => (b.tools ?? 0) - (a.tools ?? 0),
    };
    return r.sort(by[sort]);
  }, [items, q, type, maker, minX, minRpm, sort]);
  const visible = list.slice(0, limit);

  const toggle = (s: string) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : p.length >= 4 ? p : [...p, s]));
  const filtered = !!(q || type || maker || minX || minRpm);
  const clear = () => { setQ(""); setType(""); setMaker(""); setMinX(""); setMinRpm(""); setLimit(PAGE); };
  const field = "w-full rounded-lg border-0 bg-white px-3 py-2.5 text-sm shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-brand-500";
  const fmt = (n: number | null) => (n === null ? "–" : n.toLocaleString("en-IN"));

  return (
    <div>
      {/* Machine type tiles */}
      <div className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <div className="flex gap-2 sm:grid sm:grid-cols-4 lg:grid-cols-7">
          {TYPES.filter(([v]) => !v || typeCount[v]).map(([v, l]) => {
            const on = type === v;
            return (
              <button key={v || "all"} type="button" onClick={() => set(setType)(v)} aria-pressed={on}
                className={`flex w-28 shrink-0 flex-col items-center gap-1 rounded-xl p-3 text-center transition sm:w-auto ${on ? "bg-brand-800 text-white shadow-md ring-2 ring-accent-500" : "bg-white text-slate-800 shadow-sm ring-1 ring-slate-200 hover:ring-brand-300"}`}>
                {v ? <MachineArt type={v} className={`h-12 w-16 ${on ? "stroke-white" : "stroke-brand-700"}`} />
                  : <span className={`grid h-12 w-16 place-items-center text-2xl font-extrabold ${on ? "text-accent-400" : "text-brand-700"}`}>{items.length}</span>}
                <span className="text-xs font-bold leading-tight">{l}</span>
                <span className={`text-[11px] ${on ? "text-slate-300" : "text-slate-500"}`}>{typeCount[v] ?? 0} machines</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manufacturer chips */}
      <div className="-mx-4 mt-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2 sm:flex-wrap">
          {[{ slug: "", name: "All manufacturers", count: items.length }, ...makers].map((m) => {
            const on = maker === m.slug;
            return (
              <button key={m.slug || "all"} type="button" onClick={() => set(setMaker)(m.slug)} aria-pressed={on}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-accent-500 text-white shadow" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-accent-500"}`}>
                {m.name} <span className={on ? "text-white/80" : "text-slate-400"}>{m.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search and spec filters */}
      <div className="mt-4 grid gap-3 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="relative">
          <span className="sr-only">Search</span>
          <svg viewBox="0 0 20 20" aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 fill-none stroke-slate-400" strokeWidth="2"><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" /></svg>
          <input value={q} onChange={(e) => set(setQ)(e.target.value)} placeholder="Search model, series or taper – e.g. BMV 50, RDX, BT-40" className={`${field} ps-9`} />
        </label>
        <label><span className="sr-only">Minimum X travel / turning diameter</span><select value={minX} onChange={(e) => set(setMinX)(e.target.value)} className={field}><option value="">Any X travel / turning Ø</option>{[300, 500, 600, 800, 1000, 1200].map((v) => <option key={v} value={v}>X / Ø ≥ {v} mm</option>)}</select></label>
        <label><span className="sr-only">Minimum spindle speed</span><select value={minRpm} onChange={(e) => set(setMinRpm)(e.target.value)} className={field}><option value="">Any spindle speed</option>{[3000, 6000, 8000, 10000, 12000].map((v) => <option key={v} value={v}>≥ {v.toLocaleString("en-IN")} rpm</option>)}</select></label>
        <label><span className="sr-only">Sort</span>
          <select value={sort} onChange={(e) => set(setSort)(e.target.value)} className={field}>
            <option value="maker">Sort: maker & model</option><option value="x">Sort: largest X / turning Ø</option><option value="rpm">Sort: highest spindle speed</option><option value="tools">Sort: most tools</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-slate-600"><b className="text-slate-900">{list.length}</b> machines · tick up to 4 to compare</p>
        {filtered && <button type="button" onClick={clear} className="font-semibold text-brand-700 hover:underline">Clear filters ✕</button>}
      </div>

      {/* Phones: cards */}
      <ul className="mt-3 grid gap-3 md:hidden">
        {visible.map((m) => {
          const on = picked.includes(m.s);
          return (
            <li key={m.s} className={`rounded-xl bg-white p-3 shadow-sm ring-1 ${on ? "ring-2 ring-accent-500" : "ring-slate-200"}`}>
              <Link href={`/cnc-machines/${m.s}`} className="flex items-center gap-3">
                <MachineImage type={m.t} photo={photos[m.s]} alt={`${m.mn} ${m.md}`} className="h-20 w-24 shrink-0 rounded-lg ring-1 ring-slate-200" />
                <span className="min-w-0">
                  <span className="inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">{typeLabel(m.t)}</span>
                  <span className="mt-1 block font-bold leading-snug text-slate-900">{m.mn} {m.md}</span>
                  <span className="block truncate text-xs text-slate-500">{m.sr}</span>
                </span>
              </Link>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[["X / Ø", m.x === null ? "–" : `${fmt(m.x)} mm`], ["Max rpm", fmt(m.rpm)], ["Tools", fmt(m.tools)]].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-slate-50 px-1 py-1.5"><dt className="text-[11px] text-slate-500">{k}</dt><dd className="text-sm font-bold tabular-nums text-slate-900">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => toggle(m.s)} disabled={!on && picked.length >= 4} aria-pressed={on}
                  className={`flex-1 rounded-lg px-3 py-2 text-sm font-bold disabled:opacity-40 ${on ? "bg-accent-500 text-white" : "bg-white text-brand-800 ring-1 ring-brand-200"}`}>
                  {on ? "✓ Added to compare" : "+ Compare"}
                </button>
                <Link href={`/cnc-machines/${m.s}`} className="flex-1 rounded-lg bg-brand-800 px-3 py-2 text-center text-sm font-bold text-white">Full specs →</Link>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Larger screens: table */}
      <div className="mt-3 hidden overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200 md:block">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-brand-800 text-left text-xs uppercase tracking-wide text-white">
            <tr><th className="w-10 px-3 py-3"><span className="sr-only">Compare</span></th><th className="px-3 py-3">Machine</th><th className="px-3 py-3">Type</th><th className="px-3 py-3 text-end">X / Ø (mm)</th><th className="px-3 py-3 text-end">Y (mm)</th><th className="px-3 py-3 text-end">Z / length (mm)</th><th className="px-3 py-3 text-end">Max rpm</th><th className="px-3 py-3">Taper / nose</th><th className="px-3 py-3 text-end">Tools</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((m) => {
              const on = picked.includes(m.s);
              return (
                <tr key={m.s} className={on ? "bg-accent-50" : "hover:bg-slate-50"}>
                  <td className="px-3 py-2.5"><input type="checkbox" aria-label={`Compare ${m.mn} ${m.md}`} checked={on} disabled={!on && picked.length >= 4} onChange={() => toggle(m.s)} className="h-4 w-4 accent-accent-500" /></td>
                  <td className="px-3 py-2.5">
                    <Link href={`/cnc-machines/${m.s}`} className="flex items-center gap-3 hover:text-brand-700">
                      <MachineImage type={m.t} photo={photos[m.s]} alt={`${m.mn} ${m.md}`} className="h-14 w-20 shrink-0 rounded-lg ring-1 ring-slate-200" />
                      <span><span className="block font-semibold text-slate-900">{m.mn} {m.md}</span><span className="block text-xs text-slate-500">{m.sr}</span></span>
                    </Link>
                  </td>
                  <td className="px-3 py-2.5"><span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">{typeLabel(m.t)}</span></td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{fmt(m.x)}</td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{fmt(m.y)}</td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{fmt(m.z)}</td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{fmt(m.rpm)}</td>
                  <td className="px-3 py-2.5">{m.taper || "–"}</td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{fmt(m.tools)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {list.length === 0 && (
        <div className="mt-3 rounded-xl bg-white p-8 text-center text-sm text-slate-600 ring-1 ring-slate-200">
          No machine matches these filters. <button type="button" onClick={clear} className="font-semibold text-brand-700 underline">Clear filters</button>
        </div>
      )}
      {list.length > visible.length && (
        <div className="mt-4 text-center">
          <button type="button" onClick={() => setLimit((n) => n + PAGE)} className="rounded-lg bg-white px-6 py-2.5 text-sm font-bold text-brand-800 shadow-sm ring-1 ring-brand-200 hover:bg-brand-50">
            Show more machines ({list.length - visible.length} left)
          </button>
        </div>
      )}

      {picked.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Compare ({picked.length}/4):</span>
            {picked.map((s) => { const m = items.find((x) => x.s === s)!; return (
              <button key={s} onClick={() => toggle(s)} className="flex items-center gap-1.5 rounded-full bg-slate-100 py-0.5 pe-3 ps-0.5 text-xs font-semibold hover:bg-red-50 hover:text-red-700">
                <MachineImage type={m.t} photo={photos[s]} alt="" className="h-7 w-9 rounded-full" />{m.mn} {m.md} ✕
              </button>
            ); })}
            <button disabled={picked.length < 2} onClick={() => router.push(`/cnc-machines/compare?m=${picked.join(",")}`)}
              className="ms-auto rounded-lg bg-accent-500 px-5 py-2 text-sm font-bold text-white hover:bg-accent-600 disabled:opacity-50">
              {picked.length < 2 ? "Pick one more" : "Compare now →"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
