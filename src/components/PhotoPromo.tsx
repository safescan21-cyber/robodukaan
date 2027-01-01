import Link from "@/i18n/client";
import type { ReactNode } from "react";
import { wikimediaSrcSet } from "@/lib/wikimedia-srcset";

// A promo card with a real photo behind it: the photo zooms gently on hover, a coloured shade from the
// left keeps the text readable. Photos are freely licensed (Wikimedia Commons); ones that ask for credit
// show it in tiny type in the corner.
export type PromoPhoto = { url: string; credit?: string; position?: string };

const SHADES = {
  brand: "from-brand-900/90 via-brand-900/45 to-transparent",
  dark: "from-slate-950/90 via-slate-900/45 to-transparent",
  accent: "from-accent-700/90 via-accent-600/45 to-transparent",
  emerald: "from-emerald-900/90 via-emerald-800/45 to-transparent",
} as const;

export function PhotoPromo({
  href, photo, shade = "dark", tag, title, text, cta, className = "",
}: {
  href: string;
  photo: PromoPhoto;
  shade?: keyof typeof SHADES;
  tag: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  cta: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={`group relative isolate flex overflow-hidden rounded-2xl text-white shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-xl ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.url}
        srcSet={wikimediaSrcSet(photo.url)}
        sizes="(min-width: 640px) 50vw, 100vw"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-110"
        style={photo.position ? { objectPosition: photo.position } : undefined}
      />
      <span aria-hidden="true" className={`absolute inset-0 -z-10 bg-gradient-to-r ${SHADES[shade]}`} />
      <span className="flex max-w-sm flex-col justify-center p-5 sm:p-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-accent-400">{tag}</span>
        <span className="mt-1.5 text-xl font-extrabold leading-tight drop-shadow sm:text-2xl">{title}</span>
        {text && <span className="mt-1.5 text-sm text-white/90 drop-shadow">{text}</span>}
        <span className="mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold ring-1 ring-white/25 backdrop-blur transition group-hover:bg-white group-hover:text-slate-900">
          {cta} <span className="inline-block transition group-hover:translate-x-0.5 rtl:-scale-x-100">→</span>
        </span>
      </span>
      {photo.credit && <span className="absolute bottom-1 right-2 text-[9px] text-white/60">{photo.credit}</span>}
    </Link>
  );
}

const U = "https://upload.wikimedia.org/wikipedia/commons/thumb";

// The photos used on the home page cards (checked Dec 2026).
export const PROMO_PHOTOS = {
  rework: {
    url: `${U}/3/36/8_%C5%9Al%C4%85ski_Festiwal_Nauki%2C_MCK%2C_Katowice%2C%2C_09.12.2024%2C_1234.jpg/960px-8_%C5%9Al%C4%85ski_Festiwal_Nauki%2C_MCK%2C_Katowice%2C%2C_09.12.2024%2C_1234.jpg`,
    credit: "Photo: Krzysztof Popławski · CC BY-SA 4.0", position: "70% 50%",
  },
  plc: {
    url: `${U}/a/a3/Simatic_S7-1200.JPG/960px-Simatic_S7-1200.JPG`,
    credit: "Photo: UlrichAAB · CC BY-SA 3.0", position: "60% 50%",
  },
  vfd: {
    url: `${U}/f/f4/MITSUBISHI_ELECTRIC_INVERTER.jpg/960px-MITSUBISHI_ELECTRIC_INVERTER.jpg`,
    credit: "Photo: Afandrf · CC BY-SA 4.0", position: "50% 60%",
  },
  loadCell: {
    url: `${U}/3/32/SWCM_pancake_load_cell.jpg/960px-SWCM_pancake_load_cell.jpg`,
    credit: "Photo: Daraceleste · CC BY-SA 4.0", position: "75% 50%",
  },
  workshop: {
    url: `${U}/6/6c/Workshop_Of_Microot.jpg/1280px-Workshop_Of_Microot.jpg`,
    credit: "Photo: Sfhhj · CC BY-SA 4.0",
  },
} satisfies Record<string, PromoPhoto>;
