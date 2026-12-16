import type { Metadata } from "next";
import Link from "@/i18n/client";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { CncFinder } from "@/components/CncFinder";
import { PhotoCredit } from "@/components/MachineArt";
import { TYPE_PHOTOS } from "@/lib/cnc-photos-free";
import { getCncPhotos, getCncSettings } from "@/lib/data";
import { notFound } from "next/navigation";
import { CNC_DATA_CHECKED, CNC_MAKERS, MACHINES, TYPE_LABEL, finderItems, type CncType } from "@/lib/cnc-machines";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

export async function generateMetadata(): Promise<Metadata> {
  if (!(await getCncSettings()).enabled) return { title: "Not found", robots: { index: false } };
  return {
  title: "CNC machine comparison – VMC, HMC, lathe specs",
  description: `Compare ${MACHINES.length} CNC machines side by side – VMC, HMC, turning centres and VTLs from Jyoti, BFW, Makino and DMG MORI. Specs from maker data.`.slice(0, 158),
  alternates: { canonical: "/cnc-machines" },
};
}

export default async function CncMachinesPage() {
  const [photos, cnc] = await Promise.all([getCncPhotos(), getCncSettings()]);
  if (!cnc.enabled) notFound();
  const shown = MACHINES.filter((m) => !cnc.hidden.includes(m.slug));
  const makers = Object.entries(CNC_MAKERS).map(([slug, m]) => ({ slug, name: m.name.split(" (")[0], full: m.name, country: m.country, count: shown.filter((x) => x.maker === slug).length })).filter((m) => m.count > 0);
  const types = (Object.keys(TYPE_LABEL) as CncType[]).map((t) => ({ t, n: shown.filter((m) => m.type === t).length })).filter((x) => x.n);
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-28">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "CNC machines",
        itemListElement: shown.slice(0, 100).map((m, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/cnc-machines/${m.slug}` })),
      }} />
      <Breadcrumbs items={[{ label: "CNC machine comparison" }]} />
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-brand-800 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-accent-500/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="relative grid items-center gap-6 px-5 py-8 sm:px-10 lg:grid-cols-[1.1fr_1fr] lg:py-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-400">{shown.length} machines · {makers.length} manufacturers · specs from maker data</p>
            <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-5xl">CNC machine <span className="text-accent-400">comparison</span></h1>
            <p className="mt-3 max-w-xl text-slate-300">Search and compare VMCs, HMCs, turning centres and VTLs side by side – travels, spindle speed and power, taper, tool magazine, rapid traverse and accuracy, exactly as each manufacturer publishes them.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {makers.map((m) => <span key={m.slug} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-bold tracking-wide ring-1 ring-white/20">{m.name}<span className="ms-1.5 text-xs font-medium text-slate-300">{m.count}</span></span>)}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="#finder" className="rounded-lg bg-accent-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-accent-500/30 hover:bg-accent-600">Find a machine ↓</a>
              <Link href="/pcb-repair/machine-control-board-repair" className="rounded-lg bg-white/10 px-5 py-2.5 text-sm font-semibold ring-1 ring-white/25 hover:bg-white/20">CNC board repair</Link>
            </div>
          </div>
          <div aria-hidden="true" className="hidden grid-cols-3 gap-2 sm:grid">
            {types.slice(0, 6).map(({ t, n }, i) => (
              <div key={t} className={`relative overflow-hidden rounded-xl bg-white ring-1 ring-white/20 ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={TYPE_PHOTOS[t].url} alt="" loading={i === 0 ? "eager" : "lazy"} className={`w-full object-contain p-2 ${i === 0 ? "h-full min-h-48" : "h-24"}`} />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent px-2 pb-1.5 pt-5 text-[11px] font-semibold">{TYPE_LABEL[t].replace(/ \(.*\)/, "")} · {n}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div id="finder" className="mt-6 scroll-mt-24"><CncFinder items={finderItems().filter((x) => !cnc.hidden.includes(x.s))} photos={photos} makers={makers.map(({ slug, name }) => ({ slug, name }))} /></div>

      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {makers.map((m) => (
          <div key={m.slug} className="rounded-xl border-s-4 border-accent-500 bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <p className="text-lg font-bold">{m.full}</p>
            <p className="text-sm text-slate-500">{m.country} · {m.count} machines listed</p>
            <p className="mt-2 text-sm"><a href={CNC_MAKERS[m.slug].site} target="_blank" rel="noopener" className="text-brand-700 hover:underline">Manufacturer website ↗</a></p>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-xl bg-amber-50 p-5 text-sm text-amber-950 ring-1 ring-amber-200">
        <p className="font-semibold">About this data</p>
        <p className="mt-1">Specifications are copied from each manufacturer&apos;s own website (link on every machine page), checked on {new Date(CNC_DATA_CHECKED).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}. Options, controllers and accuracy standards differ between makers, and specs can change – always confirm with the manufacturer or dealer before buying. More manufacturers are being added. Spotted a mistake? <Link href="/contact" className="font-semibold underline">Tell us</Link>.</p>
      </section>
      <section className="mt-6 rounded-xl bg-white p-5 text-sm shadow-sm ring-1 ring-slate-200">
        <p className="font-semibold">Photo credits</p>
        <p className="mt-1 text-slate-600">Machines without a photo of their own show a typical photo of their type (marked &ldquo;Typical photo&rdquo;) – it shows the kind of machine, not that exact model. All photos are free-licence images from Wikimedia Commons:</p>
        <ul className="mt-2 grid gap-1 text-slate-600 sm:grid-cols-2">
          {(Object.keys(TYPE_PHOTOS) as CncType[]).map((t) => <li key={t}><b className="font-semibold text-slate-800">{TYPE_LABEL[t]}:</b> <PhotoCredit photo={{ ...TYPE_PHOTOS[t], representative: false }} className="inline" /></li>)}
        </ul>
      </section>
      <section className="mt-6 rounded-xl bg-white p-5 text-sm shadow-sm ring-1 ring-slate-200">
        <p className="font-semibold">Own a CNC machine?</p>
        <p className="mt-1 text-slate-700">We repair CNC drive, servo, SMPS and control boards at component level, and explain <Link href="/fault-codes" className="font-semibold text-brand-700 hover:underline">servo, VFD &amp; PLC error codes</Link>. <Link href="/pcb-repair/machine-control-board-repair" className="font-semibold text-brand-700 hover:underline">CNC board repair →</Link></p>
      </section>
    </div>
  );
}
