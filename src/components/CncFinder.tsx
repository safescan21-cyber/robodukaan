"use client";

import { useMemo, useState } from "react";
import Link, { useRouter } from "@/i18n/client";
import type { FinderItem } from "@/lib/cnc-machines";
import { photoOrTypical } from "@/lib/cnc-photos-free";
import { MachineImage, type MachinePhoto } from "./MachineArt";

const TYPES: [string, string][] = [["", "All types"], ["vmc", "VMC"], ["hmc", "HMC"], ["5axis", "5-axis"], ["drill-tap", "Drill-tap"], ["turning", "Turning / lathe"], ["vtl", "VTL"]];
const typeName = (t: string) => TYPES.find(([v]) => v === t)?.[1] ?? t;
const turningType = (t: string) => t === "turning" || t === "vtl";

// Search, filter and pick up to 4 machines to compare. Photo cards by default, or a compact table.
export function CncFinder({ items, makers, photos = {} }: { items: FinderItem[]; makers: { slug: string; name: string }[]; photos?: Record<string, MachinePhoto> }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [maker, setMaker] = useState("");
  const [minX, setMinX] = useState("");
  const [minRpm, setMinRpm] = useState("");
  const [sort, setSort] = useState("maker");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [picked, setPicked] = useState<string[]>([]);

  const typeCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const m of items) if (!maker || m.mk === maker) c[m.t] = (c[m.t] ?? 0) + 1;
    return c;
  }, [items, maker]);
  const makerCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const m of items) if (!type || m.t === type) c[m.mk] = (c[m.mk] ?? 0) + 1;
    return c;
  }, [items, type]);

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

  const toggle = (s: string) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : p.length >= 4 ? p : [...p, s]));
  const field = "w-full rounded-lg border-0 bg-white px-3 py-2.5 text-sm shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-brand-500";
  const chip = (on: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${on ? "bg-brand-700 text-white shadow-sm" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300"}`;
  const filtered = Boolean(q || type || maker || minX || minRpm);

  return (
    <div>
      {/* Type and maker chips */}
      <div className="space-y-2.5">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Machine type">
          {TYPES.filter(([v]) => !v || typeCounts[v]).map(([v, l]) => (
            <button key={v || "all"} type="button" aria-pressed={type === v} onClick={() => setType(v)} className={chip(type === v)}>
              {l}{v ? <span className={`ms-1.5 text-xs ${type === v ? "text-white/80" : "text-slate-400"}`}>{typeCounts[v]}</span> : null}
            </button>
          ))}
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Manufacturer">
          <button type="button" aria-pressed={!maker} onClick={() => setMaker("")} className={chip(!maker)}>All makers</button>
          {makers.filter((m) => makerCounts[m.slug]).map((m) => (
            <button key={m.slug} type="button" aria-pressed={maker === m.slug} onClick={() => setMaker(maker === m.slug ? "" : m.slug)} className={chip(maker === m.slug)}>
              {m.name}<span className={`ms-1.5 text-xs ${maker === m.slug ? "text-white/80" : "text-slate-400"}`}>{makerCounts[m.slug]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-4">
        <label className="sm:col-span-2"><span className="sr-only">Search</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search model, series or taper – e.g. BMV 50, RDX, BT-40" className={field} /></label>
        <label><span className="sr-only">Minimum X travel / turning diameter</span><select value={minX} onChange={(e) => setMinX(e.target.value)} className={field}><option value="">Any X travel / turning Ø</option>{[300, 500, 600, 800, 1000, 1200].map((v) => <option key={v} value={v}>X / Ø ≥ {v} mm</option>)}</select></label>
        <label><span className="sr-only">Minimum spindle speed</span><select value={minRpm} onChange={(e) => setMinRpm(e.target.value)} className={field}><option value="">Any spindle speed</option>{[3000, 6000, 8000, 10000, 12000].map((v) => <option key={v} value={v}>≥ {v.toLocaleString("en-IN")} rpm</option>)}</select></label>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-slate-600">
          <b>{list.length}</b> machines · tick up to 4 to compare
          {filtered && <button type="button" onClick={() => { setQ(""); setType(""); setMaker(""); setMinX(""); setMinRpm(""); }} className="ms-2 font-semibold text-brand-700 hover:underline">Clear filters</button>}
        </p>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border-0 bg-white px-2 py-1.5 ring-1 ring-slate-200">
              <option value="maker">Maker & model</option><option value="x">Largest X / turning Ø</option><option value="rpm">Highest spindle speed</option><option value="tools">Most tools</option>
            </select>
          </label>
          <div className="flex rounded-lg bg-white p-0.5 ring-1 ring-slate-200" role="group" aria-label="View">
            {(["cards", "table"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-md px-2.5 py-1 text-xs font-semibold ${view === v ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                {v === "cards" ? "▦ Cards" : "☰ Table"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === "cards" ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => {
            const on = picked.includes(m.s);
            const turning = turningType(m.t);
            const tiles: [string, string][] = turning
              ? [["Turning Ø", m.x ? `${m.x} mm` : "–"], ["Length", m.z ? `${m.z} mm` : "–"], ["Max rpm", m.rpm ? m.rpm.toLocaleString("en-IN") : "–"]]
              : [["X × Y × Z", m.x ? `${m.x}×${m.y ?? "–"}×${m.z ?? "–"}` : "–"], ["Max rpm", m.rpm ? m.rpm.toLocaleString("en-IN") : "–"], ["Tools", m.tools ? String(m.tools) : "–"]];
            return (
              <article key={m.s} className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${on ? "ring-2 ring-brand-500" : "ring-1 ring-slate-200"}`}>
                <Link href={`/cnc-machines/${m.s}`} className="block border-b border-slate-100 bg-white" tabIndex={-1} aria-hidden="true">
                  <MachineImage type={m.t} photo={photoOrTypical(photos[m.s], m.t)} alt={`${m.mn} ${m.md}`} tag className="aspect-[4/3] w-full p-3 transition duration-300 group-hover:scale-[1.03]" />
                </Link>
                <span className="absolute start-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-700 shadow-sm ring-1 ring-slate-200">{typeName(m.t)}</span>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-accent-600">{m.mn}</p>
                  <Link href={`/cnc-machines/${m.s}`} className="mt-0.5 text-lg font-extrabold leading-tight text-slate-900 hover:text-brand-700">{m.md}</Link>
                  <p className="text-xs text-slate-500">{m.sr}{m.taper ? ` · ${m.taper}` : ""}</p>
                  <dl className="mt-3 grid grid-cols-3 gap-2">
                    {tiles.map(([k, v]) => (
                      <div key={k} className="rounded-lg bg-slate-50 px-2 py-1.5 text-center ring-1 ring-slate-100">
                        <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{k}</dt>
                        <dd className="mt-0.5 truncate text-sm font-bold tabular-nums text-slate-900">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-auto flex items-center gap-2 pt-4">
                    <Link href={`/cnc-machines/${m.s}`} className="flex-1 rounded-lg bg-brand-700 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-brand-800">View specs</Link>
                    <label className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold ring-1 ${on ? "bg-brand-50 text-brand-800 ring-brand-300" : "text-slate-700 ring-slate-200 hover:bg-slate-50"} ${!on && picked.length >= 4 ? "cursor-not-allowed opacity-50" : ""}`}>
                      <input type="checkbox" checked={on} disabled={!on && picked.length >= 4} onChange={() => toggle(m.s)} className="h-4 w-4 accent-brand-600" aria-label={`Compare ${m.mn} ${m.md}`} />
                      Compare
                    </label>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="w-10 px-3 py-3"><span className="sr-only">Compare</span></th><th className="px-3 py-3">Machine</th><th className="px-3 py-3">Type</th><th className="px-3 py-3 text-end">X / Ø (mm)</th><th className="px-3 py-3 text-end">Y (mm)</th><th className="px-3 py-3 text-end">Z / length (mm)</th><th className="px-3 py-3 text-end">Max rpm</th><th className="px-3 py-3">Taper / nose</th><th className="px-3 py-3 text-end">Tools</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((m) => {
                const on = picked.includes(m.s);
                return (
                  <tr key={m.s} className={on ? "bg-brand-50" : "hover:bg-slate-50"}>
                    <td className="px-3 py-2.5"><input type="checkbox" aria-label={`Compare ${m.mn} ${m.md}`} checked={on} disabled={!on && picked.length >= 4} onChange={() => toggle(m.s)} className="h-4 w-4 accent-brand-600" /></td>
                    <td className="px-3 py-2.5">
                      <Link href={`/cnc-machines/${m.s}`} className="flex items-center gap-3 hover:text-brand-700">
                        <MachineImage type={m.t} photo={photoOrTypical(photos[m.s], m.t)} alt={`${m.mn} ${m.md}`} className="h-12 w-16 shrink-0 rounded-md bg-white ring-1 ring-slate-200" />
                        <span><span className="block font-semibold text-slate-900">{m.mn} {m.md}</span><span className="block text-xs text-slate-500">{m.sr}</span></span>
                      </Link>
                    </td>
                    <td className="px-3 py-2.5"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">{typeName(m.t)}</span></td>
                    <td className="px-3 py-2.5 text-end tabular-nums">{m.x ?? "–"}</td>
                    <td className="px-3 py-2.5 text-end tabular-nums">{m.y ?? "–"}</td>
                    <td className="px-3 py-2.5 text-end tabular-nums">{m.z ?? "–"}</td>
                    <td className="px-3 py-2.5 text-end tabular-nums">{m.rpm ? m.rpm.toLocaleString("en-IN") : "–"}</td>
                    <td className="px-3 py-2.5">{m.taper || "–"}</td>
                    <td className="px-3 py-2.5 text-end tabular-nums">{m.tools ?? "–"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {list.length === 0 && <p className="mt-3 rounded-xl bg-white p-6 text-center text-sm text-slate-500 ring-1 ring-slate-200">No machine matches these filters.</p>}

      {picked.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-2xl backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Compare ({picked.length}/4):</span>
            {picked.map((s) => { const m = items.find((x) => x.s === s)!; return (
              <button key={s} onClick={() => toggle(s)} className="flex items-center gap-1.5 rounded-full bg-slate-100 py-0.5 pe-3 ps-0.5 text-xs font-semibold hover:bg-red-50 hover:text-red-700">
                <MachineImage type={m.t} photo={photoOrTypical(photos[s], m.t)} alt="" cover className="h-7 w-9 rounded-full bg-white" />{m.mn} {m.md} ✕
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
