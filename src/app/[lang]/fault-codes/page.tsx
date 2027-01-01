import type { Metadata } from "next";
import Link from "@/i18n/client";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { RepairCta } from "@/components/LocationBlocks";
import { getT } from "@/i18n/server";
import { DRIVE_BRANDS, codeSlug } from "@/lib/fault-codes";
import { FaultSearch } from "@/components/FaultSearch";
import { FaultBrowser } from "@/components/FaultBrowser";
import { STORE } from "@/lib/constants";
import { CategoryIcon } from "@/components/CategoryIcon";
import { pageSeoMeta } from "@/lib/page-seo";

export const metadata: Metadata = {
  title: "VFD, servo & PLC error codes – meaning & fix",
  description: "VFD, servo, CNC and PLC error codes explained – oc, AL-014, F07801, 2310, Err02, SV0401, SF LED – causes and fixes for Delta, Siemens, ABB, Inovance, Fanuc.",
  // Content is English in every language; the canonical is the English address.
  ...pageSeoMeta("/fault-codes", "en", true),
  alternates: { canonical: "/fault-codes" },
};

export default async function FaultCodesPage() {
  const { t } = await getT();
  const total = DRIVE_BRANDS.reduce((n, b) => n + b.codes.length, 0);
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Breadcrumbs items={[{ label: t("nav.faultCodes") }]} />
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-brand-800 px-5 py-8 text-white sm:px-10 sm:py-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-accent-500/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/3 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" />
        <p className="relative text-xs font-semibold uppercase tracking-widest text-accent-400">{total} codes · {DRIVE_BRANDS.length} brands · free</p>
        <h1 className="relative mt-2 text-3xl font-extrabold sm:text-4xl">{t("fault.title")}</h1>
        <p className="relative mt-2 max-w-2xl text-slate-300">{t("fault.intro")}</p>
        <div className="relative mt-6 max-w-2xl"><FaultSearch /></div>
        <p className="relative mt-4 flex flex-wrap gap-2 text-xs">
          {["oc", "ov", "Lv", "GFF", "AL-014", "E.OC1", "F07801", "2310", "Err02", "SV0401", "SF LED"].map((x) => (
            <Link key={x} href={`/fault-codes?q=${encodeURIComponent(x)}`} className="rounded-full bg-white/10 px-3 py-1 font-mono ring-1 ring-white/20 hover:bg-white/20">{x}</Link>
          ))}
        </p>
      </section>
      <FaultBrowser brands={DRIVE_BRANDS.map((b) => ({ slug: b.slug, name: b.short && b.brand.length > 22 ? b.short : b.brand, kind: b.kind ?? "vfd", count: b.codes.length }))} />
      <h2 className="mt-12 text-2xl font-extrabold">Browse by brand</h2>
      {(["vfd", "servo", "cnc", "plc", "comm"] as const).map((kind) => {
        const brands = DRIVE_BRANDS.filter((b) => (b.kind ?? "vfd") === kind);
        const style = { vfd: ["motor", "bg-brand-50 text-brand-700"], servo: ["drone", "bg-violet-50 text-violet-700"], cnc: ["wrench", "bg-amber-50 text-amber-700"], plc: ["chip", "bg-emerald-50 text-emerald-700"], comm: ["wifi", "bg-sky-50 text-sky-700"] }[kind];
        return (
          <section key={kind} className="mt-10">
            <div className="flex items-center gap-3">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${style[1]}`}><CategoryIcon name={style[0]} className="h-6 w-6" /></span>
              <h2 className="text-xl font-bold">{kind === "vfd" ? "VFD / inverter (AC drive) error codes" : kind === "servo" ? "Servo drive alarm codes" : kind === "cnc" ? "CNC control alarms" : kind === "plc" ? "PLC error codes & status LED faults" : "HMI & PLC communication errors (Modbus, DF1, SNPX, FINS, PPI …)"}</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {brands.map((b) => (
                <Link key={b.slug} href={`/fault-codes/${b.slug}`} className="group flex flex-col rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-brand-500">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-lg font-bold group-hover:text-brand-700">{b.brand}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${style[1]}`}>{b.codes.length} codes</span>
                  </div>
                  <p className="mt-0.5 text-sm text-slate-500">{b.series}</p>
                  <p className="mt-3 flex flex-wrap gap-1.5">
                    {b.codes.slice(0, 5).map((c) => <span key={c.code} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">{c.code.split(" / ")[0]}</span>)}
                  </p>
                  <span className="mt-auto pt-3 text-sm font-semibold text-brand-700 opacity-0 transition group-hover:opacity-100">See all codes <span className="inline-block rtl:-scale-x-100">→</span></span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      <section className="mt-8">
        <h2 className="text-xl font-bold">Earth (ground) fault code on each brand</h2>
        <p className="mt-1 text-sm text-slate-600">The same fault has a different code on every brand – find yours:</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] bg-white text-sm ring-1 ring-slate-200">
            <thead className="bg-slate-50 text-left"><tr><th className="px-3 py-2">Brand</th><th className="px-3 py-2">Code</th><th className="px-3 py-2">Also shown as</th></tr></thead>
            <tbody>
              {DRIVE_BRANDS.flatMap((b) => b.codes.filter((c) => /earth|ground/i.test(c.name) && !/inverter unit/i.test(c.name)).slice(0, 1).map((c) => (
                <tr key={b.slug} className="border-t border-slate-100">
                  <td className="px-3 py-2">{b.brand}</td>
                  <td className="px-3 py-2"><Link href={`/fault-codes/${b.slug}/${codeSlug(c)}`} className="font-mono text-brand-700 hover:underline">{c.code}</Link></td>
                  <td className="px-3 py-2 font-mono text-xs text-slate-500">{c.aliases?.join(", ")}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="mt-6 rounded bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">⚠️ {t("fault.note")}</p>
      <section className="mt-10 overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 to-teal-900 text-white shadow-lg">
        <div className="h-2 bg-[repeating-linear-gradient(135deg,#f59e0b_0_14px,#0f172a_14px_28px)]" aria-hidden="true" />
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <h2 className="text-2xl font-extrabold sm:text-3xl">Fault won&apos;t clear?</h2>
            <p className="mt-2 text-emerald-50">Send us the code, the make and model, and a photo of the board. Our technicians tell you what&apos;s wrong and repair it at component level – with a tested, warrantied board back to you.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/pcb-repair#repair-form" className="rounded-lg bg-white px-5 py-2.5 font-bold text-emerald-900 hover:bg-emerald-50">Get a free repair quote</Link>
              {STORE.whatsapp ? <a href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hi, my machine shows fault code: ")}`} target="_blank" rel="noopener" className="rounded-lg bg-[#25D366] px-5 py-2.5 font-bold text-white hover:brightness-95">WhatsApp us</a> : null}
              <Link href="/electrical-faults" className="rounded-lg px-5 py-2.5 font-semibold text-white ring-1 ring-white/40 hover:bg-white/10">Electrical fault guides</Link>
            </div>
          </div>
          <div className="rounded-xl bg-black/20 p-5 text-sm ring-1 ring-white/10 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-200">We repair</p>
            <p className="mt-2 flex flex-wrap gap-2">
              {["VFD / AC drives", "Servo drives", "PLC & I/O", "HMI panels", "SMPS", "CNC boards"].map((x) => <span key={x} className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{x}</span>)}
            </p>
            <p className="mt-4 text-emerald-100">Courier from anywhere in India · free photo check · no work without your approval</p>
          </div>
        </div>
      </section>
      <div className="mt-8"><RepairCta place="your factory" /></div>
    </div>
  );
}
