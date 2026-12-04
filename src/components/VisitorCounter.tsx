"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";

type Stats = { show: boolean; total: number; today: number; online: number; since: string | null };

// Live "visitors so far · online now" counter (database function public_visit_stats, update 030).
// Real numbers only; hidden when the admin switches it off or before the first visit is counted.
let shared: Promise<Stats | null> | null = null;
const load = () => (shared ??= Promise.resolve(getSupabase().rpc("public_visit_stats")).then(({ data }) => (data as Stats) ?? null, () => null));

export function VisitorCounter({ variant = "strip" }: { variant?: "strip" | "footer" }) {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    // wait a moment so this visit is already counted
    const first = setTimeout(() => load().then(setS), 2500);
    const t = setInterval(() => { shared = null; load().then(setS); }, 120_000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, []);
  if (!s || !s.show || s.total < 1) return null;
  const n = (x: number) => x.toLocaleString("en-IN");
  if (variant === "footer") {
    return (
      <p className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-white/5 px-3 py-2 text-sm text-slate-200 ring-1 ring-white/10">
        <span>👀 <b className="text-white">{n(s.total)}</b> visitors so far</span>
        <span>· <b className="text-white">{n(s.today)}</b> today</span>
        <span className="inline-flex items-center gap-1.5">· <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" /><b className="text-white">{n(Math.max(s.online, 1))}</b> online now</span>
      </p>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap" title={`${n(s.total)} visitors so far, ${n(s.today)} today`}>
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
      <b className="text-white">{n(s.total)}</b> visitors · <b className="text-white">{n(Math.max(s.online, 1))}</b> online
    </span>
  );
}
