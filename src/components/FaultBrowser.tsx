"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/i18n/client";
import { loadFaultItems, type FaultItem } from "./FaultSearch";

const KINDS: [string, string][] = [["", "All"], ["vfd", "VFD / inverter"], ["servo", "Servo"], ["cnc", "CNC"], ["plc", "PLC"], ["comm", "HMI & communication"]];
const KIND_TAG: Record<string, string> = { vfd: "bg-brand-50 text-brand-700", servo: "bg-violet-50 text-violet-700", cnc: "bg-amber-50 text-amber-700", plc: "bg-emerald-50 text-emerald-700", comm: "bg-sky-50 text-sky-700" };
const PAGE = 24;

// Browse every code as cards: filter by equipment type and brand, then "Show more".
export function FaultBrowser({ brands }: { brands: { slug: string; name: string; kind: string; count: number }[] }) {
  const [items, setItems] = useState<FaultItem[] | null>(null);
  const [kind, setKind] = useState("");
  const [brand, setBrand] = useState("");
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { loadFaultItems().then(setItems); }, []);

  const brandList = brands.filter((b) => !kind || b.kind === kind);
  const list = useMemo(() => (items ?? []).filter((x) => (!kind || x.k === kind) && (!brand || x.bs === brand)), [items, kind, brand]);
  const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition ${on ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-slate-700 ring-slate-300 hover:ring-brand-500"}`;

  return (
    <section className="mt-8">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Equipment type">
        {KINDS.map(([v, l]) => (
          <button key={v} role="tab" aria-selected={kind === v} onClick={() => { setKind(v); setBrand(""); setShown(PAGE); }} className={chip(kind === v)}>{l}</button>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-500">Brand</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button onClick={() => { setBrand(""); setShown(PAGE); }} className={chip(!brand)}>All</button>
        {brandList.map((b) => (
          <button key={b.slug} onClick={() => { setBrand(b.slug); setShown(PAGE); }} className={chip(brand === b.slug)}>
            {b.name} <span className="ms-1 text-xs font-normal opacity-70">{b.count}</span>
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm text-slate-600">{items ? <><b>{list.length}</b> fault codes</> : "Loading fault codes…"}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {!items && Array.from({ length: 6 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200/70" />)}
        {list.slice(0, shown).map((x) => (
          <Link key={`${x.bs}/${x.s}`} href={`/fault-codes/${x.bs}/${x.s}`} className="group flex flex-col rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-brand-500">
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-md bg-slate-900 px-2 py-1 font-mono text-xs font-bold text-white">{x.c.split(" / ")[0]}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${KIND_TAG[x.k] ?? KIND_TAG.vfd}`}>{KINDS.find(([v]) => v === x.k)?.[1]}</span>
            </div>
            <p className="mt-2 line-clamp-2 font-semibold text-slate-900 group-hover:text-brand-700">{x.n}</p>
            <p className="mt-auto pt-2 text-xs text-slate-500">{x.b}</p>
          </Link>
        ))}
      </div>
      {list.length > shown && (
        <div className="mt-5 text-center">
          <button onClick={() => setShown((s) => s + PAGE * 2)} className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 ring-1 ring-slate-300 hover:ring-brand-600">
            Show more ({list.length - shown} more)
          </button>
        </div>
      )}
    </section>
  );
}
