import "server-only";
import type { Metadata } from "next";
import { getCategories, getCncSettings, getPageSeoRows } from "./data";
import { getDictionary, getLocale } from "@/i18n/server";
import { makeT } from "@/i18n/translate";
import { REPAIR_SERVICES } from "./seo-content";
import { REPAIR_BRANDS } from "./repair-brands";
import { DRIVE_BRANDS } from "./fault-codes";
import { MACHINES, fullName } from "./cnc-machines";
import { allKeywords } from "./product-seo";
import {
  categoryDefaults, cncDefaults, cncMachineDefaults, contactDefaults, faultBrandDefaults, faultCodesDefaults,
  repairBrandDefaults, repairDefaults, repairServiceDefaults, type PageDefaults,
} from "./page-defaults";

// The saved text of Admin → SEO → Pages laid over a page's built-in metadata. Empty fields keep the built-in text.
// Pages that are translated only use it in English; `englishOnly` pages (English in every language) always do.
// The Open Graph title and description (WhatsApp, Facebook, LinkedIn previews) follow the title and description.
export async function withPageSeo(path: string, base: Metadata, englishOnly = false): Promise<Metadata> {
  if (!englishOnly && (await getLocale()) !== "en") return base;
  const row = (await getPageSeoRows())[path];
  if (!row) return base;
  const keywords = allKeywords(row);
  return {
    ...base,
    ...(row.seo_title ? { title: { absolute: row.seo_title } } : {}),
    ...(row.seo_description ? { description: row.seo_description } : {}),
    ...(keywords.length ? { keywords } : {}),
  };
}

export type SeoPage = { path: string; label: string; group: string; title: string; description: string };

const shown = (d: PageDefaults) => ({
  title: typeof d.title === "string" ? `${d.title} | PCBDukaan` : (d.title as { absolute?: string } | undefined)?.absolute ?? "",
  description: d.description ?? "",
});

// Every page that can be edited in Admin → SEO → Pages, with the title and description it has by itself.
export async function getSeoPages(): Promise<SeoPage[]> {
  const [categories, cnc, en] = await Promise.all([getCategories(), getCncSettings(), getDictionary("en")]);
  const t = makeT(en, en);
  const page = (group: string, path: string, label: string, d: PageDefaults): SeoPage => ({ group, path, label, ...shown(d) });
  return [
    page("Main pages", "/", "Home", { title: { absolute: t("meta.title") }, description: t("meta.description") }),
    page("Main pages", "/contact", "Contact", contactDefaults(t)),
    ...categories.map((c) => page("Categories", `/category/${c.slug}`, c.name, categoryDefaults(c, t, "en"))),
    page("Repair", "/pcb-repair", "PCB repair", repairDefaults(t, "en")),
    ...REPAIR_SERVICES.map((s) => page("Repair", `/pcb-repair/${s.slug}`, s.name, repairServiceDefaults(s))),
    ...REPAIR_BRANDS.map((b) => page("Repair", `/pcb-repair/${b.service}/${b.slug}`, `${b.brand} ${b.noun} repair`, repairBrandDefaults(b))),
    page("Fault codes", "/fault-codes", "Fault codes", faultCodesDefaults()),
    ...DRIVE_BRANDS.map((b) => page("Fault codes", `/fault-codes/${b.slug}`, `${b.brand} codes`, faultBrandDefaults(b))),
    ...(cnc.enabled ? [
      page("CNC machines", "/cnc-machines", "CNC machine comparison", cncDefaults()),
      ...MACHINES.filter((m) => !cnc.hidden.includes(m.slug)).map((m) => page("CNC machines", `/cnc-machines/${m.slug}`, fullName(m), cncMachineDefaults(m))),
    ] : []),
  ];
}

// Pages with saved keywords, for the site search and the chat.
export async function getPagesWithKeywords(): Promise<{ path: string; label: string; description: string; keywords: string[] }[]> {
  const rows = Object.values(await getPageSeoRows()).map((r) => ({ r, keywords: allKeywords(r) })).filter((x) => x.keywords.length);
  if (!rows.length) return [];
  const pages = new Map((await getSeoPages()).map((p) => [p.path, p]));
  return rows.flatMap(({ r, keywords }) => {
    const p = pages.get(r.path);
    return p ? [{ path: p.path, label: p.label, description: r.seo_description || p.description, keywords }] : [];
  });
}
