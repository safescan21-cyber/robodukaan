// Built-in titles and descriptions of the pages listed in Admin → SEO → Pages. One place for both the page
// itself (its fallback when nothing is saved) and the admin (which shows what Google gets today).
import type { Metadata } from "next";
import type { Category } from "./types";
import { CATEGORY_GUIDES, type RepairService } from "./seo-content";
import { kindLabel, type DriveBrand } from "./fault-codes";
import type { RepairBrand } from "./repair-brands";
import { MACHINES, TYPE_LABEL, fullName, type CncMachine, type CncType } from "./cnc-machines";
import { pageSeoMeta } from "./page-seo";

type T = (key: string, vars?: Record<string, string | number>) => string;
export type PageDefaults = Pick<Metadata, "title" | "description">;

const fit = (options: string[], max: number) => options.find((o) => o.length <= max) ?? options[options.length - 1];

export const categoryDefaults = (c: Category, t: T, locale: string): PageDefaults => {
  const g = CATEGORY_GUIDES[c.slug];
  return {
    title: g?.title ?? t("meta.categoryTitle", { name: c.name }),
    description: g?.description ?? [c.description, t("meta.categoryTail")].filter(Boolean).join(" "),
    ...pageSeoMeta(`/category/${c.slug}`, locale),
  };
};

export const contactDefaults = (t: T): PageDefaults => ({ title: t("nav.contact"), description: t("meta.contact") });

export const repairDefaults = (t: T, locale: string): PageDefaults => ({
  title: t("nav.pcbRepairService"),
  description: t("repairPage.metaDescription"),
  ...pageSeoMeta("/pcb-repair", locale),
});

// From here on the pages are in English in every language; the canonical is the English address.
export const repairServiceDefaults = (s: RepairService): PageDefaults => ({
  title: s.title, description: s.description, ...pageSeoMeta(`/pcb-repair/${s.slug}`, "en", true),
});

export const repairBrandDefaults = (b: RepairBrand): PageDefaults => ({
  title: fit([`${b.brand} ${b.noun} repair in India – board level`, `${b.brand} ${b.noun} repair in India`, `${b.brand} ${b.noun} repair`], 48),
  description: `${b.brand} ${b.noun} repair at component level – ${b.series}. Free photo quote, no work without your approval, tested before return. Courier from anywhere in India.`.slice(0, 158),
});

export const faultCodesDefaults = (): PageDefaults => ({
  title: "VFD, servo & PLC error codes – meaning & fix",
  description: "VFD, servo, CNC and PLC error codes explained – oc, AL-014, F07801, 2310, Err02, SV0401, SF LED – causes and fixes for Delta, Siemens, ABB, Inovance, Fanuc.",
  ...pageSeoMeta("/fault-codes", "en", true),
});

export function faultBrandDefaults(b: DriveBrand): PageDefaults {
  const codes = b.codes.slice(0, 4).map((c) => c.code).join(", ");
  const short = b.codes.slice(0, 2).map((c) => c.code).join(", ");
  // Keep titles under ~60 characters (with " | PCBDukaan") so Google shows them in full.
  const opts = b.kind === "cnc"
    ? [`${b.brand} alarm list – meaning & fix`, `${b.brand} alarms – meaning & fix`, `${b.short ?? b.brand} alarms – meaning & fix`]
    : b.kind === "servo"
    ? [`${b.brand} alarm codes – meaning & fix`, `${b.brand} alarm codes`]
    : b.kind === "plc"
    ? [`${b.brand} error codes & LED faults – fix`, `${b.brand} error codes & LEDs`, `${b.brand} error codes`]
    : b.kind === "comm"
    ? [`${b.brand} – meaning & fix`, `${b.brand}`, `${b.short ?? b.brand} error codes – meaning & fix`]
    : [`${b.brand} inverter & VFD error codes – meaning & fix`, `${b.brand} inverter & VFD error codes`, `${b.brand} VFD error codes – fix`, `${b.brand} VFD error codes`];
  const main = fit(opts, 48);
  return {
    title: `${main} (${short}…)`.length <= 48 ? `${main} (${short}…)` : main,
    description: `${b.brand} ${kindLabel(b)} error codes ${codes} and more explained: meaning, common causes and what to check. ${b.series}.`.slice(0, 158),
  };
}

export const cncDefaults = (): PageDefaults => ({
  title: "CNC machine comparison – VMC, HMC, lathe specs",
  description: `Compare ${MACHINES.length} CNC machines side by side – VMC, HMC, turning centres and VTLs from Jyoti, BFW, Makino and DMG MORI. Specs from maker data.`.slice(0, 158),
});

export function cncMachineDefaults(m: CncMachine): PageDefaults {
  const name = fullName(m);
  const s = m.specs;
  const facts = [s.x_travel && `X ${s.x_travel}`, s.max_turn_dia && `turning Ø ${s.max_turn_dia}`, s.max_rpm, s.spindle_taper, s.tools && `${s.tools} tools`].filter(Boolean).join(", ");
  return {
    title: fit([`${name} specifications & comparison`, `${name} specifications`, `${name} specs`], 48),
    description: `${name} (${TYPE_LABEL[m.type as CncType]}) technical specifications: ${facts}. Compare with similar machines.`.slice(0, 158),
  };
}
