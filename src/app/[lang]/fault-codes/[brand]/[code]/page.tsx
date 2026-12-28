import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/i18n/client";
import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ExpertBox } from "@/components/ExpertBox";
import { RepairCta } from "@/components/LocationBlocks";
import { FaultCta } from "@/components/FaultCta";
import { getT } from "@/i18n/server";
import { DRIVE_BRANDS, codeSlug, getFaultCode, kindLabel } from "@/lib/fault-codes";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

// One page per error code, so a search for e.g. "AL-014 earth fault" or "Delta ocA" lands on the exact answer.
// (Returns brand + code pairs itself, so it never depends on the parent's list.)
export async function generateStaticParams() {
  const all = DRIVE_BRANDS.flatMap((b) => b.codes.map((c) => ({ brand: b.slug, code: codeSlug(c) })));
  return (await lang()) === "en" ? all : all.slice(0, 1);
}

const fit = (options: string[], max: number) => options.find((o) => o.length <= max) ?? options[options.length - 1];

export async function generateMetadata(props: PageProps<"/[lang]/fault-codes/[brand]/[code]">): Promise<Metadata> {
  const { brand, code } = await props.params;
  const f = getFaultCode(brand, code);
  if (!f) return { title: "Not found" };
  const { brand: b, code: c } = f;
  const first = c.code.split(" / ")[0];
  const word = b.kind === "servo" || b.kind === "cnc" ? "alarm" : "error";
  // ≤ 48 characters + " | PCBDukaan" so Google shows the whole title.
  const title = fit([
    `${b.brand} ${first} ${word}: ${c.name} – fix`,
    `${b.brand} ${first}: ${c.name}`,
    `${b.brand} ${first} ${word} – meaning & fix`,
    ...(b.short ? [`${b.short} ${first} ${word}: ${c.name} – fix`, `${b.short} ${first}: ${c.name}`, `${b.short} ${first} ${word} – meaning & fix`, `${b.short} ${first} ${word}`] : []),
    `${first}: ${c.name}`,
    `${b.brand} ${first} ${word}`,
  ], 48);
  const also = c.aliases?.length ? ` (also ${c.aliases.slice(0, 3).join(", ")})` : "";
  return {
    title,
    description: `${b.brand} ${kindLabel(b)} ${word} ${c.code}${also}: ${c.name}. Causes: ${c.causes.slice(0, 2).join("; ")}. What to check and how to fix it.`.slice(0, 158),
    alternates: { canonical: `/fault-codes/${b.slug}/${codeSlug(c)}` },
  };
}

export default function FaultCodePage(props: PageProps<"/[lang]/fault-codes/[brand]/[code]">) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-md bg-slate-100" />}>
        <FaultCode params={props.params} />
      </Suspense>
    </div>
  );
}

async function FaultCode({ params }: Pick<PageProps<"/[lang]/fault-codes/[brand]/[code]">, "params">) {
  const { brand, code } = await params;
  const f = getFaultCode(brand, code);
  if (!f) notFound();
  const { brand: b, code: c } = f;
  const { t } = await getT();
  const url = `${SITE}/fault-codes/${b.slug}/${codeSlug(c)}`;
  const word = b.kind === "servo" || b.kind === "cnc" ? "alarm" : "error";
  // One-paragraph answer at the top: meaning, the most common cause, the first check and whether it is a board fault.
  const lower = (x: string) => (/^[A-Z][a-z]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x); // keeps "DC", "IGBT", "PLC"
  const cause = lower(c.causes[0]).replace(/\.$/, "");
  const quick = [
    `${c.code} on ${/^[AEIOU]/i.test(b.brand) ? "an" : "a"} ${b.brand} ${kindLabel(b)} means ${lower(c.name).replace(/\.$/, "")}.`,
    cause.toLowerCase() !== c.name.toLowerCase().replace(/\.$/, "") ? `The most common cause is ${cause}.` : "",
    `First, ${lower(c.check[0]).replace(/\.$/, "")}.`,
    c.board ? "If it comes back after the checks, the fault is usually on the board and needs repair." : "It is usually cleared with checks and settings, without new parts.",
  ].filter(Boolean).join(" ");
  const idx = b.codes.indexOf(c);
  const related = [...b.codes.slice(idx + 1), ...b.codes.slice(0, idx)].slice(0, 8);
  // Same problem on other brands (by the first important word of the name, e.g. "overcurrent", "earth").
  const key = /earth|ground|overcurrent|overvoltage|undervoltage|overheat|overload|encoder|phase loss|eeprom|memory|watchdog|battery|no power/i.exec(c.name)?.[0].toLowerCase();
  const sameOther = key
    ? DRIVE_BRANDS.filter((x) => x.slug !== b.slug).flatMap((x) => x.codes.filter((y) => {
        const n = y.name.toLowerCase();
        return key === "earth" || key === "ground" ? /earth|ground/.test(n) : n.includes(key);
      }).slice(0, 1).map((y) => ({ x, y }))).slice(0, 8)
    : [];
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Fault codes", item: `${SITE}/fault-codes` },
          { "@type": "ListItem", position: 3, name: `${b.brand} fault codes`, item: `${SITE}/fault-codes/${b.slug}` },
          { "@type": "ListItem", position: 4, name: c.code, item: url },
        ],
      }} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: [
          { "@type": "Question", name: `What does ${b.brand} ${word} ${c.code} mean?`,
            acceptedAnswer: { "@type": "Answer", text: quick } },
          { "@type": "Question", name: `What causes ${b.brand} ${c.code}?`,
            acceptedAnswer: { "@type": "Answer", text: c.causes.join(". ") + "." } },
          { "@type": "Question", name: `How to fix ${b.brand} ${c.code}?`,
            acceptedAnswer: { "@type": "Answer", text: c.check.join(". ") + "." } },
        ],
      }} />
      <Breadcrumbs schema={false} items={[{ label: t("nav.faultCodes"), href: "/fault-codes" }, { label: b.brand, href: `/fault-codes/${b.slug}` }, { label: c.code }]} />
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-brand-800 p-6 text-white sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-accent-500/20 blur-3xl" />
        <p className="relative text-xs font-semibold uppercase tracking-widest text-accent-400">{b.brand} · {kindLabel(b)} {word}</p>
        <h1 className="relative mt-3 flex flex-wrap items-center gap-3 text-2xl font-extrabold sm:text-3xl">
          <span className="rounded-lg bg-white px-3 py-1 font-mono text-slate-900 shadow">{c.code}</span>
          <span>{c.name}</span>
        </h1>
        <p className="relative mt-3 text-sm text-slate-300">{b.series}</p>
        <div className="relative mt-4 flex flex-wrap gap-2 text-xs">
          {c.board
            ? <span className="rounded-full bg-amber-400/20 px-3 py-1 font-semibold text-amber-200 ring-1 ring-amber-300/40">🔧 Often needs board repair</span>
            : <span className="rounded-full bg-emerald-400/20 px-3 py-1 font-semibold text-emerald-200 ring-1 ring-emerald-300/40">✓ Usually fixed by checks &amp; settings</span>}
          {c.aliases?.slice(0, 4).map((a) => <span key={a} className="rounded-full bg-white/10 px-3 py-1 font-mono ring-1 ring-white/20">{a}</span>)}
        </div>
      </header>

      <section aria-labelledby="quick-answer" className="mt-6 rounded-xl border-s-4 border-accent-500 bg-accent-50 p-5 ring-1 ring-accent-500/30">
        <h2 id="quick-answer" className="text-sm font-bold uppercase tracking-wide text-accent-700">Quick answer</h2>
        <p className="mt-1 text-slate-800">{quick}</p>
      </section>

      <section className="mt-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-bold">What {c.code} means</h2>
        <p className="mt-2 text-slate-700">
          {b.kind === "plc" || b.kind === "comm" || b.kind === "cnc" ? (
            <><strong className="font-mono">{c.code}</strong> on a {b.brand} means: <strong>{c.name.toLowerCase()}</strong>.
            {" "}Note what the machine was doing and whether it happens after a power cut, a program change or at random – that points to the cause.</>
          ) : (
            <>When a {b.brand} {kindLabel(b)} shows <strong className="font-mono">{c.code}</strong>, it has stopped to protect itself: <strong>{c.name.toLowerCase()}</strong>.
            {" "}Write down when it appears (at start, while accelerating, while stopping, or at random) – that tells you most about the cause.</>
          )}
        </p>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-5">
        <section className="rounded-xl border-t-4 border-red-500 bg-white p-5 shadow-sm ring-1 ring-slate-200 md:col-span-2">
          <h2 className="flex items-center gap-2 text-lg font-bold"><span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">!</span>{t("fault.causes")}</h2>
          <ul className="mt-3 space-y-2 text-slate-700">{c.causes.map((x) => <li key={x} className="flex gap-2"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />{x}</li>)}</ul>
        </section>
        <section className="rounded-xl border-t-4 border-emerald-500 bg-white p-5 shadow-sm ring-1 ring-slate-200 md:col-span-3">
          <h2 className="flex items-center gap-2 text-lg font-bold"><span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">✓</span>{t("fault.check")}</h2>
          <ol className="mt-3 space-y-3 text-slate-700">{c.check.map((x, i) => (
            <li key={x} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">{i + 1}</span><span>{x}</span></li>
          ))}</ol>
        </section>
      </div>

      <FaultCta brand={b} code={c} />
      <p className="mt-4 rounded bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">⚠️ {t("fault.note")}</p>
      {b.source ? <p className="mt-2 text-xs text-slate-500">Code number and name as listed in: {b.source}. Causes and checks are general guidance – confirm with the manual for your exact model.</p> : null}

      <ExpertBox path={`/fault-codes/${b.slug}/${codeSlug(c)}`} className="mt-6" />
      {sameOther.length ? (
        <section className="mt-6">
          <h2 className="text-lg font-bold">Same fault on other brands</h2>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {sameOther.map(({ x, y }) => (
              <li key={x.slug}><Link href={`/fault-codes/${x.slug}/${codeSlug(y)}`} className="inline-block rounded-full bg-white px-3 py-1 ring-1 ring-slate-300 hover:ring-brand-600">{x.brand} <span className="font-mono">{y.code.split(" / ")[0]}</span></Link></li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-6">
        <h2 className="text-lg font-bold">Other {b.brand} codes</h2>
        <ul className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
          {related.map((r) => (
            <li key={r.code}><Link href={`/fault-codes/${b.slug}/${codeSlug(r)}`} className="text-brand-700 hover:underline"><span className="font-mono">{r.code}</span> – {r.name}</Link></li>
          ))}
        </ul>
        <p className="mt-3 text-sm"><Link href={`/fault-codes/${b.slug}`} className="font-semibold text-brand-700 hover:underline">All {b.brand} codes →</Link>
          {" · "}<Link href="/pcb-design" className="text-brand-700 hover:underline">Learn PCB design &amp; repair basics</Link>
          {" · "}<Link href="/pcb-repair-course" className="text-brand-700 hover:underline">PCB repair course</Link></p>
      </section>
      <div className="mt-8"><RepairCta place={b.kind === "cnc" ? `${b.brand} control` : `${b.brand} drive`} /></div>
    </>
  );
}
