import Link from "@/i18n/client";
import { STORE } from "@/lib/constants";
import { BrandBadges } from "./BrandBadges";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "./ContactNumber";
import { mailHref } from "@/lib/mail-link";

const BRANDS = ["Siemens", "ABB", "Delta", "Mitsubishi", "Allen-Bradley", "Schneider", "Omron", "Fanuc", "Yaskawa", "Danfoss", "LS Electric", "INVT", "Fuji", "Hitachi", "Toshiba", "Lenze", "Vacon", "Panasonic", "Weintek", "Mean Well"];
const INDUSTRIES = ["Pharma", "Food processing", "Textile", "Plastic & injection moulding", "Packaging", "Automotive", "Steel & foundry", "Cement", "Printing", "Water treatment", "Machine builders", "Panel builders"];

// Orange "machine stopped?" call-to-action + brand strip, shown above the footer on public pages.
export function SiteStrips() {
  const tel = STORE.phone.replace(/[^\d+]/g, "");
  return (
    <div className="border-b border-white/10">
      <section className="bg-gradient-to-r from-accent-600 to-accent-500 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-2xl font-extrabold tracking-tight">Machine stopped? Board failed?</p>
            <p className="mt-1 text-sm text-orange-50">VFD · Servo · PLC · HMI · SMPS · CNC boards – component-level repair, courier from anywhere in India.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/pcb-repair#repair-form" className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800">Get a free repair quote</Link>
            {STORE.whatsapp ? <a href={`https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent("Hi, I need help with a faulty board / machine.")}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white hover:brightness-95"><WhatsAppIcon className="h-5 w-5" /><span dir="ltr">{STORE.phone || `+${STORE.whatsapp}`}</span></a> : null}
            {STORE.email ? <a href={mailHref()} className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-accent-700 hover:bg-orange-50"><MailIcon className="h-4 w-4" />Email us</a> : null}
            {tel ? <a href={`tel:${tel}`} className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-accent-700 hover:bg-orange-50"><PhoneIcon className="h-4 w-4" />Call</a> : null}
            <Link href="/fault-codes" className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/60 hover:bg-white/10">Look up an error code</Link>
          </div>
        </div>
      </section>
      <section className="bg-slate-950 py-5" aria-label="Brands we repair">
        <p className="mx-auto max-w-7xl px-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">Multi-brand repair · {BRANDS.length}+ manufacturers</p>
        {/* One list, shown once: the scrolling strip printed every brand twice in the page (SEO guide, duplicate content). */}
        <BrandBadges brands={BRANDS} className="mx-auto mt-3 max-w-7xl px-4" />
      </section>
      <section className="bg-slate-900 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 text-sm">
          <span className="me-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">Industries we serve</span>
          {INDUSTRIES.map((x) => <Link key={x} href="/pcb-repair" className="rounded-full bg-white/5 px-3 py-1 text-slate-200 ring-1 ring-white/10 hover:bg-white/10">{x}</Link>)}
        </div>
      </section>
    </div>
  );
}
