"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/i18n/client";
import type { SiteSection } from "@/lib/site-sections";

// Desktop top menu: Shop / Repair & Support / Learn & Fix dropdowns with a short line under every link.
export function NavSections({ sections }: { sections: SiteSection[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, []);

  return (
    <ul ref={ref} className="flex items-stretch text-sm font-medium">
      {sections.map((s) => {
        const isOpen = open === s.key;
        return (
          <li key={s.key} className="relative" onMouseEnter={() => setOpen(s.key)} onMouseLeave={() => setOpen(null)}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.key)}
              className={`flex h-full items-center gap-1.5 whitespace-nowrap px-4 py-3 hover:bg-white/10 ${isOpen ? "bg-white/10" : ""}`}>
              <span aria-hidden="true">{s.icon}</span>{s.title}
              <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true">
                <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
              </svg>
            </button>
            {isOpen && (
              <div className="absolute start-0 top-full z-50 w-[36rem] rounded-b-xl border border-slate-200 bg-white p-4 text-slate-800 shadow-2xl"
                onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(null); }}>
                <p className="px-2 text-xs text-slate-500">{s.intro}</p>
                <ul className="mt-2 grid grid-cols-2 gap-1">
                  {s.items.map((it) => (
                    <li key={it.href + it.label}>
                      <Link href={it.href} className="flex gap-3 rounded-lg p-2 hover:bg-brand-50">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-lg" aria-hidden="true">{it.icon}</span>
                        <span className="min-w-0">
                          <span className="block font-semibold text-slate-900">{it.label}</span>
                          <span className="block text-xs font-normal text-slate-500">{it.desc}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={s.cta.href} className="mt-3 block rounded-lg bg-brand-600 px-4 py-2 text-center font-semibold text-white hover:bg-brand-700">{s.cta.label} →</Link>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
