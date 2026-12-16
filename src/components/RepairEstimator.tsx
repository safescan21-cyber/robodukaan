"use client";

import { useId, useState } from "react";
import Link, { useI18n } from "@/i18n/client";
import { formatINR, GST_RATE } from "@/lib/format";

// Repair cost estimator (PCB repair pages): pick the equipment and its size → typical repair price from
// the site's own price list (lib/seo-content REPAIR_SERVICES), with GST. Optionally type what a new unit
// costs to see the saving. The exact price still comes in the free quote after the photo check.
const gst = (n: number) => Math.round(n * (1 + GST_RATE / 100));

export type EstimatorService = { slug: string; name: string; prices: { item: string; from: number; to?: number }[] };

export function RepairEstimator({ services, initial, formHref = "#repair-form" }: { services: EstimatorService[]; initial?: string; formHref?: string }) {
  const { t } = useI18n();
  const id = useId();
  const list = services.filter((s) => s.prices.length);
  const [slug, setSlug] = useState(list.find((s) => s.slug === initial)?.slug ?? list[0]?.slug ?? "");
  const [size, setSize] = useState(0);
  const [newPrice, setNewPrice] = useState("");
  const svc = list.find((s) => s.slug === slug) ?? list[0];
  const band = svc?.prices[Math.min(size, (svc?.prices.length ?? 1) - 1)];

  // Compared with the top of the range (or the starting price when there is no top) – the careful figure.
  const newN = Number(newPrice.replace(/[^\d.]/g, ""));
  const repairTop = band ? gst(band.to ?? band.from) : 0;
  const saving = band && newN > 0
    ? (repairTop >= newN ? { amount: 0, pct: 0 } : { amount: newN - repairTop, pct: Math.round(((newN - repairTop) / newN) * 100) })
    : null;

  if (!svc || !band) return null;
  return (
    <section className="rounded-md bg-white p-5 ring-1 ring-slate-200" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="text-lg font-bold">🧮 {t("est.title")}</h2>
      <p className="mt-1 text-sm text-slate-600">{t("est.intro")}</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">{t("est.what")}
          <select value={svc.slug} onChange={(e) => { setSlug(e.target.value); setSize(0); }} className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2">
            {list.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </label>
        <fieldset className="text-sm">
          <legend className="font-medium">{t("est.size")}</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {svc.prices.map((p, i) => (
              <button key={p.item} type="button" onClick={() => setSize(i)} aria-pressed={size === i}
                className={`rounded-full px-3 py-1.5 ring-1 ${size === i ? "bg-brand-600 font-semibold text-white ring-brand-600" : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-50"}`}>
                {p.item}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-4 rounded-md bg-brand-50 p-4 ring-1 ring-brand-100" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">{t("est.typical")}</p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">
          {band.to ? `${formatINR(band.from)} – ${formatINR(band.to)}` : t("est.from", { price: formatINR(band.from) })}
          <span className="ms-2 text-sm font-semibold text-slate-600">+ {GST_RATE}% GST</span>
        </p>
        <p className="text-sm text-slate-600">
          {band.to
            ? t("est.withGst", { range: `${formatINR(gst(band.from))} – ${formatINR(gst(band.to))}` })
            : t("est.withGst", { range: t("est.from", { price: formatINR(gst(band.from)) }) })}
        </p>
      </div>

      <label className="mt-4 block text-sm font-medium">{t("est.newLabel")}
        <span className="mt-1 flex items-center rounded-md border border-slate-300 bg-white focus-within:ring-2 focus-within:ring-brand-500">
          <span className="ps-3 text-slate-500">₹</span>
          <input inputMode="numeric" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="45000"
            className="w-full rounded-md bg-transparent px-2 py-2 outline-none" aria-describedby={`${id}-new`} />
        </span>
        <span id={`${id}-new`} className="mt-1 block text-xs font-normal text-slate-500">{t("est.newHelp")}</span>
      </label>
      {saving && (
        <p className={`mt-3 rounded-md p-3 text-sm ${saving.amount > 0 ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200" : "bg-slate-50 text-slate-700 ring-1 ring-slate-200"}`} aria-live="polite">
          {saving.amount > 0
            ? <>💰 {t("est.save", { amount: formatINR(saving.amount), pct: saving.pct })}</>
            : t("est.noSave")}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link href={formHref} className="rounded-md bg-accent-600 px-4 py-2 text-sm font-bold text-white hover:bg-accent-700">{t("est.cta")}</Link>
        <p className="text-xs text-slate-500">{t("est.note")}</p>
      </div>
    </section>
  );
}
