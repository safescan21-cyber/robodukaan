import Link from "@/i18n/client";
import { getT } from "@/i18n/server";

export async function Logo({ light = false }: { light?: boolean }) {
  const { t } = await getT();
  const g = light ? "pdLogoF" : "pdLogoH"; // gradient ids: header and footer each draw the logo once
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={t("logo.home")}>
      {/* Drawn inline (not a separate image file) so the logo always shows, even while the server is busy.
          The mark: a shop bag ("dukaan") with a PCB-trace "P" and solder-pad dots. Same drawing as /logo-mark.svg. */}
      <svg viewBox="0 0 64 64" width={46} height={46} aria-hidden="true" className={`h-11 w-11 shrink-0 drop-shadow-sm sm:h-12 sm:w-12 ${light ? "rounded-xl bg-white p-1" : ""}`}>
        <defs>
          <linearGradient id={`${g}b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b6ae3" /><stop offset=".5" stopColor="#1d3f97" /><stop offset="1" stopColor="#0d1f49" /></linearGradient>
          <linearGradient id={`${g}o`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffc27a" /><stop offset="1" stopColor="#f97316" /></linearGradient>
        </defs>
        <path d="M22 21v-4.5a10 10 0 0 1 20 0V21" fill="none" stroke="#14306f" strokeWidth="4.4" strokeLinecap="round" />
        <path d="M8.5 20.5h47l-3.7 33.2a6.5 6.5 0 0 1-6.5 5.8H18.7a6.5 6.5 0 0 1-6.5-5.8z" fill={`url(#${g}b)`} />
        <path d="M8.5 20.5h47l-.6 5.2H9.1z" fill="#fff" opacity=".14" />
        <circle cx="22" cy="21" r="3" fill={`url(#${g}o)`} />
        <circle cx="42" cy="21" r="3" fill={`url(#${g}o)`} />
        <path d="M45.5 33h4.5l2-2" fill="none" stroke="#8fb0f8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity=".8" />
        <circle cx="52.6" cy="30.4" r="1.4" fill="#8fb0f8" opacity=".9" />
        <path d="M26.5 50.5V30h7.5a7.2 7.2 0 0 1 0 14.4h-7.5" fill="none" stroke="#fff" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="26.5" cy="51" r="4" fill={`url(#${g}o)`} stroke="#0d1f49" strokeWidth="1.4" />
        <circle cx="26.5" cy="51" r="1.3" fill="#0d1f49" />
      </svg>
      <span className="leading-none">
        <span className={`block text-xl font-black tracking-tight sm:text-2xl ${light ? "text-white" : "text-brand-800"}`}>
          PCB<span className={light ? "text-accent-500" : "text-white [text-shadow:0_1px_0_rgb(90_36_6/0.5)]"}>Dukaan</span>
        </span>
        <span className={`hidden text-[10px] font-medium uppercase tracking-[0.18em] sm:block ${light ? "text-slate-400" : "text-bhagwa-900"}`}>
          {t("logo.tagline")}
        </span>
      </span>
    </Link>
  );
}
