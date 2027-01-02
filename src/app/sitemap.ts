import type { MetadataRoute } from "next";
import { getAllProductLinks, getShopCategories, getOpenJobs, getCaseStudies, getCncSettings, getBlogPosts } from "@/lib/data";
import { AREAS, STATES, isFeaturedArea } from "@/lib/locations";
import { REPAIR_GUIDES } from "@/lib/repair-guides";
import { INDUSTRIES } from "@/lib/industries";
import { DRIVE_BRANDS, codeSlug } from "@/lib/fault-codes";
import { PCB_LESSONS } from "@/lib/pcb-design";
import { REPAIR_BRANDS } from "@/lib/repair-brands";
import { ELECTRICAL_FAULTS } from "@/lib/electrical-faults";
import { MACHINES as CNC } from "@/lib/cnc-machines";
import { REPAIR_SERVICES } from "@/lib/seo-content";
import { languageAlternates } from "@/i18n/config";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

// Translated pages list every language version (location pages are English only).
function langs(path: string) {
  const out: Record<string, string> = {};
  for (const [tag, href] of Object.entries(languageAlternates(path || "/"))) out[tag] = `${SITE}${href === "/" ? "" : href}`;
  return { languages: out };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products, jobs, cases, cnc, posts] = await Promise.all([getShopCategories(), getAllProductLinks(), getOpenJobs(), getCaseStudies(), getCncSettings(), getBlogPosts()]);
  const pages = ["", "/products", "/pcb-repair", "/careers", "/about", "/contact", "/shipping-returns", "/terms", "/privacy", "/track", "/site-map", "/locations", "/bulk-quote", "/quick-order", "/replacement-finder", "/fault-codes", "/repair-partners", ...(cases.length ? ["/repair-case-studies"] : []), "/repair-guides", "/pcb-repair-course", "/industries"].map((p) => ({
    url: `${SITE}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : p === "/pcb-repair" || p === "/products" ? 0.9 : 0.4,
    ...(p === "/locations" || p === "/fault-codes" || p === "/repair-partners" || p === "/repair-case-studies" || p === "/repair-guides" || p === "/industries" ? {} : { alternates: langs(p) }),
  }));
  return [
    ...pages,
    ...categories.map((c) => ({ url: `${SITE}/category/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.8, alternates: langs(`/category/${c.slug}`) })),
    ...products.map((p) => ({ url: `${SITE}/products/${p.slug}`, lastModified: p.updated_at ?? p.created_at, changeFrequency: "weekly" as const, priority: 0.7, alternates: langs(`/products/${p.slug}`) })),
    ...STATES.map((s) => ({ url: `${SITE}/locations/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...REPAIR_SERVICES.map((r) => ({ url: `${SITE}/pcb-repair/${r.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...REPAIR_GUIDES.map((g) => ({ url: `${SITE}/repair-guides/${g.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...INDUSTRIES.map((x) => ({ url: `${SITE}/industries/${x.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...cases.map((c) => ({ url: `${SITE}/repair-case-studies/${c.slug}`, lastModified: c.updated_at, changeFrequency: "monthly" as const, priority: 0.6 })),
    // Blog posts from Admin → SEO → Posts: listed as soon as they're published, gone when unpublished.
    ...(posts.length ? [{ url: `${SITE}/blog`, lastModified: posts[0].published_at ?? undefined, changeFrequency: "weekly" as const, priority: 0.6 }] : []),
    ...posts.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...DRIVE_BRANDS.map((b) => ({ url: `${SITE}/fault-codes/${b.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...DRIVE_BRANDS.flatMap((b) => b.codes.map((c) => ({ url: `${SITE}/fault-codes/${b.slug}/${codeSlug(c)}`, changeFrequency: "monthly" as const, priority: 0.5 }))),
    ...REPAIR_BRANDS.map((b) => ({ url: `${SITE}/pcb-repair/${b.service}/${b.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE}/electrical-faults`, changeFrequency: "monthly" as const, priority: 0.7 },
    ...(cnc.enabled ? [{ url: `${SITE}/cnc-machines`, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...(cnc.enabled ? CNC.filter((m) => !cnc.hidden.includes(m.slug)) : []).map((m) => ({ url: `${SITE}/cnc-machines/${m.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...ELECTRICAL_FAULTS.map((f) => ({ url: `${SITE}/electrical-faults/${f.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    { url: `${SITE}/pcb-design`, changeFrequency: "monthly" as const, priority: 0.7 },
    ...PCB_LESSONS.map((l) => ({ url: `${SITE}/pcb-design/${l.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...AREAS.filter((x) => isFeaturedArea(x.state, x.slug)).map((x) => ({ url: `${SITE}/locations/${x.state}/${x.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...jobs.map((j) => ({ url: `${SITE}/careers/${j.slug}`, lastModified: j.created_at, changeFrequency: "weekly" as const, priority: 0.5, alternates: langs(`/careers/${j.slug}`) })),
  ];
}
