import type { Metadata } from "next";
import Link from "@/i18n/client";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { CncFinder } from "@/components/CncFinder";
import { MachineArt, MachineImage } from "@/components/MachineArt";
import { getCncPhotos, getCncSettings } from "@/lib/data";
import { REPAIR_TERMS } from "@/lib/constants";
import { notFound } from "next/navigation";
import { CNC_DATA_CHECKED, CNC_MAKERS, MACHINES, SPEC_ROWS, TYPE_LABEL, TYPE_SHORT, bestIndexes, finderItems, makerName, type CncType } from "@/lib/cnc-machines";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";
// The two machines shown in the hero's side-by-side example (both are similar-size VMCs).
const HERO_PAIR = ["jyoti-rdx-20", "bfw-bmv-50-tc24"];
const HERO_ROWS = ["x_travel", "max_rpm", "tools", "spindle_taper"] as const;

export async function generateMetadata(): Promise<Metadata> {
  if (!(await getCncSettings()).enabled) return { title: "Not found", robots: { index: false } };
  return {
  title: "CNC machine comparison – VMC, HMC, lathe specs",
  description: `Compare ${MACHINES.length} CNC machines side by side – VMC, HMC, turning centres and VTLs from Jyoti, BFW, Makino and DMG MORI. Specs from maker data.`.slice(0, 158),
  alternates: { canonical: "/cnc-machines" },
};
}

// Badge letters for a maker: "Jyoti CNC" → JC, "BFW" → BFW, "Makino" → M.
const initials = (name: string) => {
  const w = name.split(" ").filter(Boolean);
  return w.length > 1 ? w.map((x) => x[0]).join("").slice(0, 2) : w[0] === w[0].toUpperCase() ? w[0].slice(0, 3) : w[0][0];
};

const Tick = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" className="h-5 w-5 shrink-0 fill-none stroke-accent-500" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m4 10.5 4 4 8-9" /></svg>
);

export default async function CncMachinesPage() {
  const [photos, cnc] = await Promise.all([getCncPhotos(), getCncSettings()]);
  if (!cnc.enabled) notFound();
  const shown = MACHINES.filter((m) => !cnc.hidden.includes(m.slug));
  const makers = Object.entries(CNC_MAKERS).map(([slug, m]) => ({ slug, name: m.name.split(" (")[0], full: m.name, country: m.country, site: m.site, count: shown.filter((x) => x.maker === slug).length })).filter((m) => m.count > 0);
  const types = (Object.keys(TYPE_LABEL) as CncType[]).map((t) => ({ t, n: shown.filter((m) => m.type === t).length })).filter((x) => x.n);
  const checked = new Date(CNC_DATA_CHECKED).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const makerList = makers.map((m) => m.name).join(", ").replace(/, ([^,]*)$/, " and $1");

  const pair = HERO_PAIR.map((s) => shown.find((m) => m.slug === s)).filter((m): m is NonNullable<typeof m> => !!m);
  const heroRows = HERO_ROWS.map((key) => {
    const row = SPEC_ROWS.find((r) => r.key === key)!;
    const values = pair.map((m) => m.specs[key]);
    return { label: row.label, values, best: bestIndexes(values, row.better, key) };
  });

  const faqs: { q: string; a: React.ReactNode; text: string }[] = [
    { q: "Where do these specifications come from?",
      text: `From each manufacturer's own website. Every machine page links to the maker's spec page it was copied from. The data was checked on ${checked}.`,
      a: <>From each manufacturer&apos;s own website. Every machine page links to the maker&apos;s spec page it was copied from. The data was checked on {checked}.</> },
    { q: "How many machines can I compare at once?",
      text: "Up to 4. Tick the machines in the list, then press Compare now to see them side by side, with the best value in each row marked.",
      a: <>Up to 4. Tick the machines in the list, then press <b>Compare now</b> to see them side by side, with the best value in each row marked.</> },
    { q: "Which manufacturers are listed?",
      text: `${makers.map((m) => `${m.full} (${m.count} machines)`).join(", ")}. More manufacturers are being added.`,
      a: <>{makers.map((m) => `${m.full} (${m.count} machines)`).join(", ")}. More manufacturers are being added.</> },
    { q: "Why do some values show a dash?",
      text: "The manufacturer doesn't publish that value openly. Some makers show the full spec sheet only after you sign in on their own site, so check their page for those details.",
      a: <>The manufacturer doesn&apos;t publish that value openly. Some makers show the full spec sheet only after you sign in on their own site, so check their page for those details.</> },
    { q: "Are prices shown?",
      text: "No. This is a specification comparison. Options, controllers and specs can change, so confirm the machine and its price with the manufacturer or dealer before buying.",
      a: <>No. This is a specification comparison. Options, controllers and specs can change, so confirm the machine and its price with the manufacturer or dealer before buying.</> },
    { q: "Do you repair CNC machine boards?",
      text: "Yes. We repair CNC drive, servo, SMPS and control boards at component level, and explain servo, VFD and PLC error codes.",
      a: <>Yes. We repair CNC drive, servo, SMPS and control boards at component level, and explain <Link href="/fault-codes" className="font-semibold text-brand-700 underline">servo, VFD &amp; PLC error codes</Link>. See <Link href="/pcb-repair/machine-control-board-repair" className="font-semibold text-brand-700 underline">CNC board repair</Link>.</> },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-28">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "CNC machines",
        itemListElement: shown.slice(0, 100).map((m, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/cnc-machines/${m.slug}` })),
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.text } })),
      }} />
      <Breadcrumbs items={[{ label: "CNC machine comparison" }]} />

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-brand-900 to-brand-800 px-5 py-8 text-white sm:px-10 sm:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:32px_32px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent-500/25 blur-3xl" />
        <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent-400 ring-1 ring-white/20">CNC machine comparison · specs from maker data</p>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">Compare CNC machines <span className="text-accent-400">side by side</span></h1>
            <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">Search {shown.length} VMCs, HMCs, turning centres and VTLs from {makerList}. Travels, spindle speed and power, taper, tool magazine, rapid traverse and accuracy, exactly as each manufacturer publishes them.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#finder" className="rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-accent-500/30 hover:bg-accent-600">Find a machine →</a>
              <Link href="/pcb-repair/machine-control-board-repair" className="rounded-xl bg-white/10 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/30 hover:bg-white/20">CNC board repair</Link>
            </div>
            <dl className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[[String(shown.length), "machines"], [String(makers.length), "manufacturers"], [String(types.length), "machine types"], ["4", "side by side"]].map(([n, l]) => (
                <div key={l} className="rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/10">
                  <dt className="sr-only">{l}</dt>
                  <dd><span className="block text-2xl font-extrabold text-white">{n}</span><span className="text-xs text-slate-400">{l}</span></dd>
                </div>
              ))}
            </dl>
          </div>

          {/* A real side-by-side example */}
          {pair.length === 2 && (
            <div className="rounded-2xl bg-white p-4 text-slate-900 shadow-2xl ring-1 ring-white/20 sm:p-5">
              <p className="text-xs font-semibold text-slate-500">Example comparison</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {pair.map((m) => (
                  <Link key={m.slug} href={`/cnc-machines/${m.slug}`} className="group">
                    <MachineImage type={m.type} photo={photos[m.slug]} alt={`${makerName(m).split(" (")[0]} ${m.model}`} className="h-24 w-full rounded-xl ring-1 ring-slate-200" />
                    <p className="mt-2 text-[11px] font-semibold text-slate-500">{makerName(m).split(" (")[0]} · {TYPE_SHORT[m.type as CncType]}</p>
                    <p className="font-bold leading-tight group-hover:text-brand-700">{m.model}</p>
                  </Link>
                ))}
              </div>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                {heroRows.map((r) => (
                  <div key={r.label} className="grid grid-cols-2 gap-3 py-2">
                    <dt className="col-span-2 -mb-1 text-[11px] font-semibold text-slate-500">{r.label}</dt>
                    {r.values.map((v, i) => (
                      <dd key={i} className={`rounded-md px-2 py-1 tabular-nums ${r.best.includes(i) ? "bg-emerald-50 font-bold text-emerald-800" : ""}`}>{v ?? "–"}</dd>
                    ))}
                  </div>
                ))}
              </dl>
              <Link href={`/cnc-machines/compare?m=${pair.map((m) => m.slug).join(",")}`} className="mt-3 block rounded-xl bg-brand-800 px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-brand-900">See the full comparison →</Link>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Filter", "Pick a machine type, maker, travel or spindle speed, or search a model."],
          ["Tick up to 4", "Tick the machines you are weighing up. They collect in the bar at the bottom."],
          ["Compare", "See every published spec side by side, with the best value in each row marked."],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-500 text-sm font-extrabold text-white">{i + 1}</span>
            <span><span className="block font-bold text-slate-900">{t}</span><span className="text-sm text-slate-600">{d}</span></span>
          </li>
        ))}
      </ol>

      {/* Finder */}
      <section id="finder" className="mt-10 scroll-mt-24">
        <h2 className="text-2xl font-extrabold text-slate-900">Find your machine</h2>
        <p className="mt-1 text-sm text-slate-600">Tap a type or a manufacturer to narrow the list.</p>
        <div className="mt-4"><CncFinder items={finderItems().filter((x) => !cnc.hidden.includes(x.s))} photos={photos} makers={makers.map(({ slug, name, count }) => ({ slug, name, count }))} /></div>
      </section>

      {/* Why this list */}
      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          ["Straight from the maker", "Specs are copied from each manufacturer's own website, and every machine page links to its source."],
          ["Like for like", "Speeds and feeds published in different units are compared on the same scale, so the best value is marked fairly."],
          ["Kept up to date", `Checked on ${checked}. More manufacturers are being added, and corrections are welcome.`],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center gap-2"><Tick /><p className="font-bold text-slate-900">{t}</p></div>
            <p className="mt-2 text-sm text-slate-600">{d}</p>
          </div>
        ))}
      </section>

      {/* Manufacturers */}
      <section className="mt-12">
        <h2 className="text-2xl font-extrabold text-slate-900">Manufacturers listed</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {makers.map((m) => (
            <div key={m.slug} className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-800 text-lg font-extrabold text-white">{initials(m.name)}</span>
                <span><span className="block font-bold leading-tight text-slate-900">{m.full}</span><span className="text-xs text-slate-500">{m.country}</span></span>
              </div>
              <p className="mt-4 text-3xl font-extrabold text-brand-800">{m.count} <span className="text-sm font-semibold text-slate-500">machines listed</span></p>
              <a href={m.site} target="_blank" rel="noopener" className="mt-auto pt-3 text-sm font-semibold text-brand-700 hover:underline">Manufacturer website ↗</a>
            </div>
          ))}
        </div>
      </section>

      {/* For CNC owners */}
      <section className="relative mt-12 overflow-hidden rounded-3xl bg-brand-900 p-6 text-white sm:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-6 hidden opacity-20 sm:block"><MachineArt type="vmc" className="h-56 w-72 stroke-white" /></div>
        <div className="relative max-w-2xl">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Own a CNC machine?</h2>
          <p className="mt-2 text-slate-300">We repair CNC drive, servo, SMPS and control boards at component level, and explain servo, VFD &amp; PLC error codes.</p>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {["Drive, servo, SMPS and control boards", "Component-level repair", ...(REPAIR_TERMS.warrantyMonths > 0 ? [`${REPAIR_TERMS.warrantyMonths}-month repair warranty`] : []), "Servo, VFD & PLC error codes explained"].map((x) => (
              <li key={x} className="flex items-center gap-2"><Tick />{x}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/pcb-repair/machine-control-board-repair" className="rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white hover:bg-accent-600">CNC board repair →</Link>
            <Link href="/fault-codes" className="rounded-xl bg-white/10 px-6 py-3 text-sm font-bold text-white ring-1 ring-white/30 hover:bg-white/20">Look up an error code</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-12">
        <h2 className="text-2xl font-extrabold text-slate-900">Questions</h2>
        <div className="mt-4 divide-y divide-slate-200 rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900">
                {f.q}<span aria-hidden="true" className="text-xl text-accent-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm text-slate-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-xl bg-amber-50 p-5 text-sm text-amber-950 ring-1 ring-amber-200">
        <p className="font-semibold">About this data</p>
        <p className="mt-1">Specifications are copied from each manufacturer&apos;s own website (link on every machine page), checked on {checked}. Options, controllers and accuracy standards differ between makers, and specs can change – always confirm with the manufacturer or dealer before buying. Spotted a mistake? <Link href="/contact" className="font-semibold underline">Tell us</Link>.</p>
      </section>
    </div>
  );
}
