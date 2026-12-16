import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import Link from "@/i18n/client";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TrustStrip } from "@/components/TrustStrip";
import { INDUSTRIES, getIndustry } from "@/lib/industries";
import { getRepairService } from "@/lib/seo-content";
import { getShopCategories } from "@/lib/data";
import { getT } from "@/i18n/server";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

// English pages are built ahead; other languages on first visit (content is English).
export async function generateStaticParams() {
  const all = INDUSTRIES.map((x) => ({ slug: x.slug }));
  return (await lang()) === "en" ? all : all.slice(0, 1);
}

export async function generateMetadata(props: PageProps<"/[lang]/industries/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const x = getIndustry(slug);
  if (!x) return { title: "Not found" };
  return { title: x.title, description: x.description, alternates: { canonical: `/industries/${x.slug}` } };
}

export default function IndustryPage(props: PageProps<"/[lang]/industries/[slug]">) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-md bg-slate-100" />}><Industry params={props.params} /></Suspense>
    </div>
  );
}

async function Industry({ params }: Pick<PageProps<"/[lang]/industries/[slug]">, "params">) {
  const { slug } = await params;
  const x = getIndustry(slug);
  if (!x) notFound();
  const [{ t }, shopCategories] = await Promise.all([getT(), getShopCategories()]);
  const repairs = x.repairs.map(getRepairService).filter((r): r is NonNullable<typeof r> => !!r);
  const categories = x.categories.map((c) => shopCategories.find((s) => s.slug === c)).filter((c): c is NonNullable<typeof c> => !!c);
  const others = INDUSTRIES.filter((o) => o.slug !== x.slug);
  return (
    <>
      <JsonLd data={[
        {
          "@context": "https://schema.org", "@type": "Service", name: x.title, description: x.description,
          serviceType: "Industrial electronics repair and spare parts", audience: { "@type": "BusinessAudience", name: `${x.name} industry` },
          provider: { "@type": "Organization", name: "PCBDukaan", url: SITE }, areaServed: { "@type": "Country", name: "India" },
          url: `${SITE}/industries/${x.slug}`,
        },
        {
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: x.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        },
      ]} />
      <Breadcrumbs items={[{ label: t("nav.industries"), href: "/industries" }, { label: x.name }]} />

      <section className="rounded-md bg-gradient-to-r from-slate-900 to-brand-800 p-6 text-white">
        <p className="text-4xl" aria-hidden="true">{x.icon}</p>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{x.title}</h1>
        <p className="mt-3 max-w-3xl text-brand-100">{x.intro}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/pcb-repair#repair-form" className="rounded-md bg-accent-500 px-5 py-2.5 font-bold text-white hover:bg-accent-600">{t("loc.getQuote")}</Link>
          <Link href="/bulk-quote" className="rounded-md bg-white/10 px-5 py-2.5 font-semibold text-white ring-1 ring-white/30 hover:bg-white/20">{t("nav.bulkQuote")}</Link>
        </div>
      </section>

      <TrustStrip variant="proof" className="mt-6" />

      <section className="mt-6 rounded-md bg-white p-5 ring-1 ring-slate-200">
        <h2 className="text-lg font-bold">Machines and the electronics in them</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500"><tr><th className="py-1 pe-4">Machine</th><th>Electronics we repair or supply</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {x.machines.map((m) => <tr key={m.name}><td className="py-2 pe-4 font-medium">{m.name}</td><td className="py-2 text-slate-700">{m.electronics}</td></tr>)}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-lg font-bold">What fails most often</h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-slate-700">{x.failures.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
        <section className="rounded-md bg-emerald-50 p-5 ring-1 ring-emerald-200">
          <h2 className="text-lg font-bold text-emerald-900">Tips for your maintenance team</h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm text-emerald-900">{x.tips.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-lg font-bold">🔧 Repairs for {x.name.toLowerCase()} plants</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {repairs.map((r) => (
              <li key={r.slug}>
                <Link href={`/pcb-repair/${r.slug}`} className="font-semibold text-brand-700 hover:underline">{r.name}</Link>
                {r.prices?.length ? <span className="text-slate-500"> · from ₹{Math.min(...r.prices.map((p) => p.from)).toLocaleString("en-IN")} + GST</span> : null}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-lg font-bold">🛒 Spare parts we stock</h2>
          {categories.length ? (
            <ul className="mt-2 space-y-2 text-sm">
              {categories.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`} className="font-semibold text-brand-700 hover:underline">{c.name}</Link></li>)}
            </ul>
          ) : <p className="mt-2 text-sm text-slate-500">See all products in the shop.</p>}
          <p className="mt-3 text-sm"><Link href="/quick-order" className="text-brand-700 hover:underline">{t("nav.quickOrder")} →</Link> · <Link href="/fault-codes" className="text-brand-700 hover:underline">{t("nav.faultCodes")} →</Link></p>
        </section>
      </div>

      <section className="mt-6 rounded-md bg-white p-5 ring-1 ring-slate-200">
        <h2 className="text-lg font-bold">{t("product.faqs")}</h2>
        <dl className="mt-2 space-y-3">
          {x.faqs.map((f) => <div key={f.q}><dt className="font-semibold">{f.q}</dt><dd className="mt-0.5 text-sm text-slate-700">{f.a}</dd></div>)}
        </dl>
      </section>

      <section className="mt-6 text-sm">
        <h2 className="font-bold">Other industries</h2>
        <p className="mt-2 flex flex-wrap gap-2">
          {others.map((o) => <Link key={o.slug} href={`/industries/${o.slug}`} className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-300 hover:ring-brand-600">{o.icon} {o.name}</Link>)}
        </p>
      </section>
    </>
  );
}
