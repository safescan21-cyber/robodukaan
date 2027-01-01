"use client";

import Link from "@/i18n/client";
import { useEffect, useState } from "react";
import type { Banner } from "@/lib/types";
import { useI18n } from "@/i18n/client";
import { heroPhoto } from "@/lib/hero-photos";
import { wikimediaSrcSet } from "@/lib/wikimedia-srcset";

// Colour of the shade over the photo (left side, behind the text): the banner's theme from Admin → Banners.
const TINTS: Record<Banner["theme"], string> = {
  blue: "from-brand-900/85 via-brand-800/55",
  orange: "from-accent-700/85 via-accent-600/50",
  dark: "from-slate-950/85 via-slate-900/55",
  green: "from-emerald-900/85 via-emerald-800/55",
};

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Slides whose photo or video may load: the first at once, then each slide as it comes up plus the one
  // after it, so the next photo is ready in time. Before, all slides downloaded on page load (slow on phones).
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]));
  const { t } = useI18n();
  const count = banners.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(t);
  }, [count, paused]);

  useEffect(() => {
    if (count < 2) return;
    const next = (index + 1) % count;
    const t = setTimeout(() => setLoaded((s) => (s.has(index) && s.has(next) ? s : new Set([...s, index, next]))), index === 0 ? 2500 : 0);
    return () => clearTimeout(t);
  }, [index, count]);

  if (count === 0) return null;
  const go = (n: number) => setIndex((n + count) % count);

  return (
    <div
      className="relative h-56 overflow-hidden rounded-md sm:h-72 lg:h-[340px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {banners.map((b, i) => (
        <div
          key={b.id}
          className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={i !== index}
        >
          {!loaded.has(i) && i !== index ? null : b.video_url ? (
            <video
              src={b.video_url}
              poster={b.image_url ?? undefined}
              className="absolute inset-0 h-full w-full object-cover"
              muted
              loop
              autoPlay
              playsInline
              preload={i === 0 ? "auto" : "metadata"}
              aria-hidden="true"
            />
          ) : (
            // The admin's banner image, else a real photo matched to the banner (see lib/hero-photos.ts).
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={b.image_url || heroPhoto(b, i).url}
              srcSet={b.image_url ? undefined : wikimediaSrcSet(heroPhoto(b, i).url)}
              sizes="(min-width: 1024px) 900px, 100vw"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              fetchPriority={i === 0 ? "high" : "auto"}
              decoding="async"
            />
          )}
          {!b.image_url && !b.video_url && heroPhoto(b, i).needsCredit && (
            <span className="absolute bottom-1 right-2 z-10 text-[10px] text-white/70">{heroPhoto(b, i).credit}</span>
          )}
          <div className={`relative flex h-full max-w-xl flex-col justify-center px-6 sm:px-16 bg-gradient-to-r ${TINTS[b.theme] ?? TINTS.dark} to-transparent`}>
            <h2 className="text-2xl font-extrabold leading-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)] sm:text-4xl">{b.title}</h2>
            {b.subtitle && <p className="mt-3 text-sm text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)] sm:text-lg">{b.subtitle}</p>}
            <Link
              href={b.link}
              tabIndex={i === index ? 0 : -1}
              className="mt-6 inline-block w-fit rounded-md bg-white px-6 py-2.5 text-sm font-bold uppercase tracking-wide text-slate-900 shadow hover:bg-accent-500 hover:text-white"
            >
              {b.cta_label || t("common.shopNow")}
            </Link>
          </div>
        </div>
      ))}
      {count > 1 && (
        <>
          <button onClick={() => go(index - 1)} className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-xl text-slate-800 shadow hover:bg-white sm:flex" aria-label={t("slider.prev")}>‹</button>
          <button onClick={() => go(index + 1)} className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-xl text-slate-800 shadow hover:bg-white sm:flex" aria-label={t("slider.next")}>›</button>
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {banners.map((b, i) => (
              <button
                key={b.id}
                onClick={() => go(i)}
                className="flex h-6 items-center px-1.5"
                aria-label={t("slider.goto", { n: i + 1 })}
                aria-current={i === index}
              >
                <span className={`block h-2.5 rounded-full transition-all ${i === index ? "w-7 bg-white" : "w-2.5 bg-white/60"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
