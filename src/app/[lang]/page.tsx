import Link from "@/i18n/client";
import { categoryPhoto, photoCredits } from "@/lib/category-photos";
import { Suspense } from "react";
import { getBanners, getCategories, getShopCategories, getProductRow } from "@/lib/data";
import { ProductGridSkeleton, ProductRow, SectionHeading } from "@/components/ProductCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import { HeroSlider } from "@/components/HeroSlider";
import { PhotoPromo, PROMO_PHOTOS } from "@/components/PhotoPromo";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { SetupNotice } from "@/components/SetupNotice";
import { QuickFacts } from "@/components/QuickFacts";
import { TrustStrip } from "@/components/TrustStrip";
import { siteSections } from "@/lib/site-sections";
import { getCncSettings, getPageSeoRows, hasBlogPosts, hasCaseStudies } from "@/lib/data";
import { FaultSearch } from "@/components/FaultSearch";
import { DRIVE_BRANDS } from "@/lib/fault-codes";
import { ELECTRICAL_FAULTS } from "@/lib/electrical-faults";
import { PCB_LESSONS } from "@/lib/pcb-design";
import { REPAIR_BRANDS } from "@/lib/repair-brands";
import { REPAIR_TERMS } from "@/lib/constants";
import type { Metadata } from "next";
import { withPageSeo } from "@/lib/seo-pages";
import { alternatesFor, getT } from "@/i18n/server";
import { JsonLd } from "@/components/JsonLd";
import { localBusinessSchema } from "@/lib/business-schema";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  const base: Metadata = { alternates: await alternatesFor("/") };
  // Once Home has been saved in Admin → SEO → Pages, an empty box there means the built-in text,
  // not the older homepage title kept in the site settings (the layout's fallback).
  if (locale === "en" && (await getPageSeoRows())["/"]) Object.assign(base, { title: { absolute: t("meta.title") }, description: t("meta.description") });
  return withPageSeo("/", base);
}

export default async function HomePage() {
  const { t, locale } = await getT();
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-5">
      <JsonLd data={localBusinessSchema()} />
      <h1 className="sr-only">{locale === "en" ? t("home.h1") : t("meta.title")}</h1>
      <Suspense fallback={<div className="h-56 animate-pulse rounded-md bg-slate-200 sm:h-72 lg:h-[340px]" />}>
        <Hero />
      </Suspense>

      <Suspense fallback={<div className="h-20 animate-pulse rounded-md bg-slate-100" />}>
        <TrustStrip />
      </Suspense>

      <Suspense fallback={<div className="h-40 animate-pulse rounded-md bg-slate-100" />}>
        <Categories />
      </Suspense>

      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <Row title="home.deals" sort="popular" featured href="/products" />
      </Suspense>

      <RecentlyViewed />

      <div className="grid gap-4 sm:grid-cols-2">
        <PhotoPromo href="/category/vfd-motor-drives" photo={PROMO_PHOTOS.vfd} shade="dark" className="min-h-48"
          tag={t("home.drivesTag")} title={t("home.drivesTitle")} text={t("home.drivesText")} cta={t("common.shopNow")} />
        <PhotoPromo href="/category/load-cells-weighing" photo={PROMO_PHOTOS.loadCell} shade="accent" className="min-h-48"
          tag={<span className="text-amber-100">{t("home.weighTag")}</span>} title={t("home.weighTitle")} text={t("home.weighText")} cta={t("common.shopNow")} />
      </div>

      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <Row title="nav.bestSellers" sort="best-selling" href="/products?sort=best-selling" />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <Row title="nav.newArrivals" sort="newest" newArrival href="/products?new=1" />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <Row title="home.smpsRow" sort="popular" category="smps-power-supplies" href="/category/smps-power-supplies" />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <Row title="home.toolsRow" sort="popular" category="test-repair-tools" href="/category/test-repair-tools" />
      </Suspense>

      <section className="relative isolate overflow-hidden rounded-2xl p-5 text-white shadow-lg sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PROMO_PHOTOS.workshop.url} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950/95 via-brand-900/85 to-brand-800/70" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-400">PCB repair workshop</p>
            <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Faulty board? We repair it at component level</h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-200">VFD, servo, PLC, HMI and SMPS boards – send photos, get a free quote, tested before it ships back.</p>
          </div>
          <Link href="/pcb-repair" className="rounded-full bg-accent-500 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-accent-600">Get a free repair quote →</Link>
        </div>
        <Suspense fallback={<div className="mt-5 h-24 animate-pulse rounded-xl bg-white/10" />}>
          <QuickFacts variant="dark" className="mt-5" />
        </Suspense>
        <span className="absolute bottom-1 right-2 text-[9px] text-white/50">{PROMO_PHOTOS.workshop.credit}</span>
      </section>

      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-slate-100" />}>
        <SectionPillars />
      </Suspense>

      <FixHub />
    </div>
  );
}

async function Hero() {
  const { t } = await getT();
  const banners = await getBanners();
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      {banners.length > 0 ? (
        <HeroSlider banners={banners} />
      ) : (
        <div className="flex h-56 items-center rounded-md bg-gradient-to-r from-brand-800 to-brand-600 px-8 text-white sm:h-72 lg:h-[340px]">
          <div>
            <p className="text-3xl font-extrabold sm:text-4xl">{t("home.heroFallback")}</p>
            <Link href="/products" className="mt-6 inline-block rounded-md bg-white px-6 py-2.5 font-bold text-slate-900">{t("common.shopNow")}</Link>
          </div>
        </div>
      )}
      <div className="hidden grid-rows-2 gap-4 lg:grid">
        <PhotoPromo href="/pcb-repair" photo={PROMO_PHOTOS.rework} shade="brand" tag={t("home.freeQuote")} title={t("home.repairTitle")} cta={t("home.sendPhotos")} />
        <PhotoPromo href="/category/plc-io-modules" photo={PROMO_PHOTOS.plc} shade="dark" tag={t("home.autoTag")} title={t("home.plcTitle")} cta={t("home.shopPlc")} />
      </div>
    </div>
  );
}

// Soft colour per category tile so the grid isn't all one blue.
const TILE = [
  "bg-brand-50 text-brand-700", "bg-amber-50 text-amber-600", "bg-violet-50 text-violet-700", "bg-emerald-50 text-emerald-700",
  "bg-sky-50 text-sky-700", "bg-rose-50 text-rose-600", "bg-orange-50 text-orange-600", "bg-teal-50 text-teal-700",
  "bg-indigo-50 text-indigo-700", "bg-lime-50 text-lime-700", "bg-cyan-50 text-cyan-700", "bg-fuchsia-50 text-fuchsia-700",
];

// "Machine stopped?" – error-code search, repair, electrical faults and learning, with real counts from the site.
function FixHub() {
  const codes = DRIVE_BRANDS.reduce((n, b) => n + b.codes.length, 0);
  const seen = new Set<string>();
  const brands = REPAIR_BRANDS.filter((b) => b.service === "vfd-drive-repair" || b.service === "servo-drive-repair" || b.service === "plc-repair")
    .filter((b) => { const k = b.brand.split(" ")[0]; if (seen.has(k)) return false; seen.add(k); return true; });
  const cards = [
    { href: "/pcb-repair", icon: "wrench", tone: "from-accent-500 to-orange-600", title: "PCB repair", text: `Component-level repair of VFD, SMPS, PLC, servo and HMI boards${REPAIR_TERMS.warrantyMonths ? ` · ${REPAIR_TERMS.warrantyMonths}-month warranty` : ""}`, cta: "Get a free quote" },
    { href: "/electrical-faults", icon: "power", tone: "from-amber-500 to-yellow-600", title: "Electrical faults", text: `${ELECTRICAL_FAULTS.length} guides – MCB/RCCB tripping, earthing, single phasing, motor overheating`, cta: "Find the cause" },
    { href: "/pcb-design", icon: "pcb", tone: "from-emerald-500 to-teal-600", title: "Learn PCB design", text: `${PCB_LESSONS.length} free lessons, from PCB basics to Gerber files`, cta: "Start learning" },
    { href: "/pcb-repair-course", icon: "kit", tone: "from-violet-500 to-indigo-600", title: "PCB repair course", text: "Hands-on training on real industrial boards", cta: "See the course" },
  ];
  return (
    <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-brand-800 text-white shadow-lg">
      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-5 lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="relative lg:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent-400">Machine stopped?</p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Find what the error code means</h2>
          <p className="mt-2 max-w-xl text-slate-300">{codes} VFD, servo and PLC error codes from {DRIVE_BRANDS.length} brands – meaning, causes and what to check first.</p>
          <div className="mt-5 max-w-xl"><FaultSearch /></div>
          <p className="mt-4 text-sm text-slate-300">Still faulty? <Link href="/pcb-repair" className="font-semibold text-accent-400 hover:underline">Send board photos for a free repair quote →</Link></p>
        </div>
        <div className="relative grid gap-3 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
          {cards.map((c) => (
            <Link key={c.href} href={c.href} className="group flex items-center gap-4 rounded-xl bg-white/5 p-4 ring-1 ring-white/10 transition hover:bg-white/10">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow ${c.tone}`}><CategoryIcon name={c.icon} className="h-6 w-6" /></span>
              <span className="min-w-0">
                <span className="block font-bold">{c.title}</span>
                <span className="block text-xs text-slate-300">{c.text}</span>
                <span className="mt-1 block text-xs font-semibold text-accent-400 group-hover:underline">{c.cta} <span className="inline-block rtl:-scale-x-100">→</span></span>
              </span>
            </Link>
          ))}
        </div>
      </div>
      <div className="relative border-t border-white/10 bg-black/20 px-6 py-4 sm:px-8 lg:px-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Brands we repair</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {brands.map((b) => (
            <Link key={`${b.service}/${b.slug}`} href={`/pcb-repair/${b.service}/${b.slug}`} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-100 ring-1 ring-white/15 hover:bg-white hover:text-slate-900">{b.brand.replace(/ \(.*\)$/, "")}</Link>
          ))}
        </div>
      </div>
    </section>
  );
}

async function Categories() {
  const { t } = await getT();
  const [all, categories] = await Promise.all([getCategories(), getShopCategories()]);
  if (all.length === 0) return <SetupNotice />;
  return (
    <section>
      <SectionHeading title={t("home.shopByCategory")} href="/products" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((c, i) => {
          const photo = categoryPhoto(c);
          return (
            <Link key={c.id} href={`/category/${c.slug}`} className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl hover:ring-brand-500">
              <span className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.url} alt={c.name} loading={i < 6 ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                ) : (
                  <span className={`flex h-full w-full items-center justify-center ${TILE[i % TILE.length]}`}><CategoryIcon name={c.icon} className="h-12 w-12" /></span>
                )}
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
                {photo && (
                  <span aria-hidden="true" className={`absolute bottom-2 start-2 flex h-8 w-8 items-center justify-center rounded-lg shadow-md ring-2 ring-white ${TILE[i % TILE.length]}`}>
                    <CategoryIcon name={c.icon} className="h-5 w-5" />
                  </span>
                )}
              </span>
              <span className="flex flex-1 items-center justify-between gap-2 px-3 py-2.5">
                <span className="text-xs font-bold leading-tight text-slate-800 group-hover:text-brand-700 sm:text-sm">{c.name}</span>
                <span aria-hidden="true" className="text-brand-600 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100 rtl:-scale-x-100">→</span>
              </span>
            </Link>
          );
        })}
      </div>
      {photoCredits(categories).length > 0 && (
        <p className="mt-2 text-[11px] leading-snug text-slate-400">
          Category photos via Wikimedia Commons:{" "}
          {photoCredits(categories).map((p, i) => (
            <span key={p.name}>{i > 0 ? " · " : ""}{p.name} – <a href={p.sourceUrl} target="_blank" rel="noopener" className="underline hover:text-slate-600">{p.credit}</a>, {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noopener license" className="underline hover:text-slate-600">{p.license}</a> : p.license}</span>
          ))}
        </p>
      )}
    </section>
  );
}

async function Row({
  title,
  sort,
  category,
  featured,
  newArrival,
  href,
}: {
  title: string;
  sort: "popular" | "best-selling" | "newest";
  category?: string;
  featured?: boolean;
  newArrival?: boolean;
  href: string;
}) {
  let products = await getProductRow(sort, { category, featured, newArrival, limit: 10 });
  // Nothing ticked as "New arrival" yet: show the latest products instead of an empty row.
  if (newArrival && products.length === 0) products = await getProductRow("newest", { category, limit: 10 });
  if (products.length === 0) return null;
  return (
    <section>
      <SectionHeading title={(await getT()).t(title)} href={href} />
      <ProductRow products={products} />
    </section>
  );
}

// The site's three parts as big cards: Shop, Repair & Support, Learn & Fix.
async function SectionPillars() {
  const { t } = await getT();
  const [cnc, showCaseStudies, showBlog] = await Promise.all([getCncSettings(), hasCaseStudies(), hasBlogPosts()]);
  const tone: Record<string, [string, string]> = {
    shop: ["from-brand-600 to-brand-800", "bg-brand-50 text-brand-700"],
    support: ["from-accent-500 to-orange-700", "bg-orange-50 text-accent-700"],
    learn: ["from-emerald-600 to-teal-700", "bg-emerald-50 text-emerald-700"],
  };
  return (
    <section aria-label="What you can do on PCBDukaan" className="grid gap-4 lg:grid-cols-3">
      {siteSections(t, { showCnc: cnc.enabled, showCaseStudies, showBlog }).map((sec) => (
        <div key={sec.key} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className={`bg-gradient-to-br p-5 text-white ${tone[sec.key][0]}`}>
            <p className="text-3xl" aria-hidden="true">{sec.icon}</p>
            <h2 className="mt-1 text-xl font-extrabold">{sec.title}</h2>
            <p className="mt-1 text-sm text-white/85">{sec.intro}</p>
          </div>
          <ul className="grid flex-1 grid-cols-2 gap-1 p-3 text-sm">
            {sec.items.slice(0, 6).map((it) => (
              <li key={it.href + it.label}>
                <Link href={it.href} className="flex items-center gap-2 rounded-lg p-2 font-medium text-slate-800 hover:bg-slate-50">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone[sec.key][1]}`} aria-hidden="true">{it.icon}</span>
                  <span className="leading-tight">{it.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={sec.cta.href} className={`m-3 mt-0 rounded-lg bg-gradient-to-r px-4 py-2.5 text-center text-sm font-bold text-white ${tone[sec.key][0]}`}>{sec.cta.label} →</Link>
        </div>
      ))}
    </section>
  );
}

