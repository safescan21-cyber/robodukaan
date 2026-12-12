import Link from "@/i18n/client";
import { getT } from "@/i18n/server";

export async function Logo({ light = false }: { light?: boolean }) {
  const { t } = await getT();
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={t("logo.home")}>
      {/* Drawn inline (not a separate image file) so the logo always shows, even while the server is busy */}
      <svg viewBox="0 0 64 64" width={44} height={44} aria-hidden="true" className={`h-11 w-11 shrink-0 ${light ? "rounded-lg bg-white p-1" : ""}`}>
        <g fill="#14306f">
          <rect x="10" y="10" width="44" height="44" rx="9" />
          {[19, 30, 41].map((v) => (
            <g key={v}>
              <rect x="2" y={v} width="10" height="4" rx="2" /><rect x="52" y={v} width="10" height="4" rx="2" />
              <rect x={v} y="2" width="4" height="10" rx="2" /><rect x={v} y="52" width="4" height="10" rx="2" />
            </g>
          ))}
        </g>
        <path d="M24 44V20h8.5a8 8 0 0 1 0 16H24" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="44" r="4.5" fill="#f97316" />
        <circle cx="24" cy="44" r="1.6" fill="#14306f" />
      </svg>
      <span className="leading-none">
        <span className={`block text-lg font-extrabold tracking-tight sm:text-xl ${light ? "text-white" : "text-brand-800"}`}>
          PCB<span className={light ? "text-accent-500" : "text-white [text-shadow:0_1px_0_rgb(90_36_6/0.5)]"}>Dukaan</span>
        </span>
        <span className={`hidden text-[10px] font-medium uppercase tracking-[0.18em] sm:block ${light ? "text-slate-400" : "text-bhagwa-900"}`}>
          {t("logo.tagline")}
        </span>
      </span>
    </Link>
  );
}
