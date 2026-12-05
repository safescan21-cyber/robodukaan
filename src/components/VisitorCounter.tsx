"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";

type Stats = { show: boolean; total: number; today: number; online: number; since: string | null };

// Live "visitors so far · online now" counter (database function public_visit_stats, update 030).
// Real numbers only; hidden when the admin switches it off or before the first visit is counted.
let shared: Promise<Stats | null> | null = null;
const load = () => (shared ??= Promise.resolve(getSupabase().rpc("public_visit_stats")).then(({ data }) => (data as Stats) ?? null, () => null));

export function VisitorCounter({ variant = "strip" }: { variant?: "strip" | "footer" | "hero" }) {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    // wait a moment so this visit is already counted
    const first = setTimeout(() => load().then(setS), 2500);
    const t = setInterval(() => { shared = null; load().then(setS); }, 120_000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, []);
  if (!s || !s.show || s.total < 1) return null;
  const n = (x: number) => x.toLocaleString("en-IN");
  const total = n(s.total);
  const online = n(Math.max(s.online, 1));
  if (variant === "hero") {
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-5 text-white shadow-lg sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/15 text-3xl" aria-hidden="true">👀</span>
          <p className="leading-tight">
            <span className="block text-3xl font-extrabold tabular-nums sm:text-4xl">{total}</span>
            <span className="text-sm font-semibold uppercase tracking-widest text-emerald-100">visitors so far</span>
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-black/15 px-4 py-3">
          <span className="relative flex h-3.5 w-3.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/70" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-white" />
          </span>
          <p className="leading-tight"><span className="block text-2xl font-extrabold tabular-nums">{online}</span><span className="text-xs font-semibold uppercase tracking-widest text-emerald-100">online now</span></p>
        </div>
      </div>
    );
  }
  if (variant === "footer") {
    return (
      <p className="inline-flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-50 ring-1 ring-emerald-400/30">
        <span>👀 <b className="text-lg font-extrabold text-white tabular-nums">{total}</b> visitors so far</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" /><b className="text-lg font-extrabold text-white tabular-nums">{online}</b> online now</span>
      </p>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-500 px-2.5 py-0.5 font-semibold text-white shadow-sm" title={`${total} visitors so far`}>
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/80" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
      </span>
      <b className="tabular-nums">{total}</b> visitors · <b className="tabular-nums">{online}</b> online
    </span>
  );
}
