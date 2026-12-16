import type { Metadata } from "next";
import Link from "@/i18n/client";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { INDUSTRIES } from "@/lib/industries";
import { getT } from "@/i18n/server";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

export const metadata: Metadata = {
  title: "Industries we serve – repair and spares by industry",
  description: "PCB, drive, PLC and weighing repair and industrial spares for pharma, food, textile, plastics, packaging, automotive, cement & steel and plant utilities.",
  alternates: { canonical: "/industries" },
};

export default async function IndustriesPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "Industries served by PCBDukaan",
        itemListElement: INDUSTRIES.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/industries/${x.slug}`, name: x.name })),
      }} />
      <Breadcrumbs items={[{ label: t("nav.industries") }]} />
      <h1 className="text-3xl font-extrabold">Industries we serve</h1>
      <p className="mt-2 max-w-3xl text-slate-700">
        Every industry breaks different boards. Pick yours to see which machines we support, what fails most often,
        the repairs we do and the spare parts we keep – with prevention tips for your maintenance team.
        We work with plants across India by courier, including the industrial estates of Uttarakhand (SIDCUL Haridwar,
        Selaqui, Pantnagar), western Uttar Pradesh and the NCR.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {INDUSTRIES.map((x) => (
          <Link key={x.slug} href={`/industries/${x.slug}`} className="group rounded-md bg-white p-5 ring-1 ring-slate-200 hover:ring-brand-600">
            <p className="text-3xl" aria-hidden="true">{x.icon}</p>
            <h2 className="mt-2 font-bold group-hover:text-brand-700">{x.name}</h2>
            <p className="mt-1 text-sm text-slate-600">{x.short}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-md bg-gradient-to-r from-slate-900 to-brand-800 p-5 text-white">
        <p className="max-w-2xl">Machine down? Send photos of the faulty board – free quote, usually within 1–2 working days.</p>
        <Link href="/pcb-repair#repair-form" className="rounded-md bg-accent-500 px-5 py-2.5 font-bold text-white hover:bg-accent-600">{t("loc.getQuote")}</Link>
      </div>
    </div>
  );
}
