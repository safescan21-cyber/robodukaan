import Link from "@/i18n/client";
import type { DriveBrand, FaultCode } from "@/lib/fault-codes";
import { repairBrandForFaultBrand } from "@/lib/repair-brands";
import { STORE } from "@/lib/constants";
import { WhatsAppIcon, waHref } from "@/components/ContactNumber";

// Call-to-action right after a fault code's causes and checks (SEO guide §8 "Error codes → repair services &
// spares"): a free photo repair quote for the matching repair service, and the spare parts that this kind of
// fault usually needs. Parts are picked from the fault's name and causes; only real shop pages are linked.
type Part = { href: string; label: string };

const SERVICE: Record<NonNullable<DriveBrand["kind"]>, { slug: string; label: string }> = {
  vfd: { slug: "vfd-drive-repair", label: "VFD / AC drive PCB repair" },
  servo: { slug: "servo-drive-repair", label: "servo drive repair" },
  plc: { slug: "plc-repair", label: "PLC repair" },
  comm: { slug: "hmi-repair", label: "HMI & PLC communication repair" },
  cnc: { slug: "machine-control-board-repair", label: "CNC & machine control board repair" },
};

// Matched on the fault's name, so "DC link overvoltage" doesn't pull in RS485 converters; `cause` also looks in
// the causes for a named failed part ("Damaged IGBT or current sensor").
const PARTS: { test: RegExp; cause?: RegExp; parts: Part[] }[] = [
  { test: /overcurrent|over current|short[ -]?circuit|igbt|earth|ground|desat|gate drive|power module|arm short/i, cause: /\bigbt|power module/i, parts: [
    { href: "/products/igbt-module-100a-1200v", label: "IGBT module 100A 1200V" },
    { href: "/products/igbt-gate-driver-board-3ph", label: "3-phase IGBT gate driver board" },
  ] },
  { test: /undervoltage|under voltage|low voltage|dc bus|dc link|capacitor|pre-?charge|overvoltage|over voltage/i, parts: [
    { href: "/products/capacitor-470uf-450v", label: "DC-bus capacitor 470 µF 450 V" },
  ] },
  { test: /power supply|no power|control power|24 ?v supply|smps/i, parts: [
    { href: "/products/smps-24v-5a-din", label: "24V 5A DIN-rail SMPS" },
    { href: "/category/smps-power-supplies", label: "industrial SMPS power supplies" },
  ] },
  { test: /communicat|modbus|rs-?485|rs-?232|timeout|network|profibus|ethernet|serial|protocol|host link|fins|ppi/i, parts: [
    { href: "/products/usb-rs485-converter", label: "USB to RS485 converter" },
    { href: "/products/rs485-ttl-isolated", label: "isolated RS485 interface board" },
  ] },
  { test: /overheat|over heat|over-?temperature|heat ?sink|fan/i, parts: [
    { href: "/category/vfd-motor-drives", label: "drive boards & spares" },
  ] },
  { test: /encoder|feedback|pg /i, parts: [
    { href: "/category/industrial-sensors", label: "sensors & encoders" },
  ] },
  { test: /\bi\/o\b|input module|output module|expansion|unit error|relay/i, parts: [
    { href: "/category/plc-io-modules", label: "PLC & I/O modules" },
    { href: "/category/relays-power-components", label: "relays & SSRs" },
  ] },
];

export function FaultCta({ brand, code }: { brand: DriveBrand; code: FaultCode }) {
  const svc = SERVICE[brand.kind ?? "vfd"];
  const rb = repairBrandForFaultBrand(brand.slug);
  const causes = code.causes.join(" ");
  const seen = new Set<string>();
  const parts = PARTS.filter((p) => p.test.test(code.name) || (p.cause?.test(causes) ?? false)).flatMap((p) => p.parts).filter((p) => !seen.has(p.href) && seen.add(p.href)).slice(0, 4);
  if (code.board && !parts.some((p) => p.href.startsWith("/category/semiconductors"))) parts.push({ href: "/category/semiconductors", label: "IGBTs, MOSFETs, diodes & driver ICs" });

  return (
    <section aria-labelledby="fault-cta" className="mt-4 overflow-hidden rounded-xl ring-1 ring-brand-200">
      <div className="grid md:grid-cols-2">
        <div className="bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white">
          <h2 id="fault-cta" className="text-lg font-bold">
            {code.board ? `Still showing ${code.code}? Get the board repaired` : `${code.code} keeps coming back?`}
          </h2>
          <p className="mt-1 text-sm text-brand-100">
            {code.board
              ? `When ${code.code} returns after these checks, the fault is usually on the power or control board. Send photos – free quote, component-level repair, load test and test video, 6-month warranty.`
              : `If the checks above don't clear it, send photos of the ${brand.brand} unit and its display – we'll tell you whether it needs a board repair, for free.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/pcb-repair#repair-form" className="rounded-md bg-accent-500 px-4 py-2 text-sm font-bold text-white hover:bg-accent-600">📷 Free photo repair quote</Link>
            {STORE.whatsapp ? (
              <a href={waHref(`Hi PCBDukaan, my ${brand.brand} shows ${code.code.split(" / ")[0]} (${code.name}). Can you help?`)} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-4 py-2 text-sm font-bold text-white hover:brightness-95">
                <WhatsAppIcon className="h-4 w-4" blink={false} /> Ask about {code.code.split(" / ")[0]} on WhatsApp
              </a>
            ) : null}
            <Link href={rb ? `/pcb-repair/${rb.service}/${rb.slug}` : `/pcb-repair/${svc.slug}`} className="rounded-md bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/30 hover:bg-white/20">
              {rb ? `${rb.brand} ${rb.noun} repair` : svc.label.charAt(0).toUpperCase() + svc.label.slice(1)} →
            </Link>
          </div>
        </div>
        <div className="bg-white p-5">
          <h3 className="font-bold">🧩 Replacement parts for this fault</h3>
          {parts.length ? (
            <ul className="mt-2 space-y-1.5 text-sm">
              {parts.map((p) => <li key={p.href}><Link href={p.href} className="font-semibold text-brand-700 hover:underline">{p.label}</Link></li>)}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-slate-600">Usually fixed by settings and wiring – no parts needed.</p>
          )}
          <p className="mt-3 text-xs text-slate-500">
            Not sure which part? <Link href="/quick-order" className="text-brand-700 hover:underline">Quick order by part number</Link> · <Link href={`/pcb-repair/${svc.slug}`} className="text-brand-700 hover:underline">{svc.label}</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
