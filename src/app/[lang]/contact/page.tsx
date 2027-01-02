import type { Metadata } from "next";
import Link from "@/i18n/client";
import { InfoPage } from "@/components/InfoPage";
import { STORE } from "@/lib/constants";
import { PhoneIcon, WhatsAppIcon } from "@/components/ContactNumber";
import { getT, alternatesFor } from "@/i18n/server";
import { getCompany } from "@/lib/data";
import { contactDefaults } from "@/lib/page-defaults";
import { withPageSeo } from "@/lib/seo-pages";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return withPageSeo("/contact", { ...contactDefaults(t), alternates: await alternatesFor("/contact") });
}

export default async function ContactPage() {
  const [{ t }, company] = await Promise.all([getT(), getCompany()]);
  const tel = STORE.phone.replace(/\s/g, "");
  return (
    <InfoPage title={t("nav.contact")}>
      <p>{t("contact.intro")}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {tel && <a href={`tel:${tel}`} className="rounded-md bg-slate-50 p-4 ring-1 ring-slate-200 hover:ring-brand-600"><p className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white"><PhoneIcon className="h-5 w-5" /></p><p className="mt-1 font-semibold">{t("contact.call")}</p><p dir="ltr">{STORE.phone}</p></a>}
        {STORE.whatsapp && <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="rounded-md bg-slate-50 p-4 ring-1 ring-slate-200 hover:ring-brand-600"><p className="wa-blink inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white"><WhatsAppIcon className="h-6 w-6" blink={false} /></p><p className="mt-1 font-semibold">WhatsApp</p><p dir="ltr">{STORE.phone || `+${STORE.whatsapp}`}</p><p>{t("contact.chat")}</p></a>}
        <a href={`mailto:${STORE.email}`} className="rounded-md bg-slate-50 p-4 ring-1 ring-slate-200 hover:ring-brand-600"><p className="text-2xl">✉️</p><p className="font-semibold">{t("form.email")}</p><p dir="ltr">{STORE.email}</p></a>
      </div>
      {/* Forms that reach us without email or phone – both work without an account. */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/pcb-repair#repair-form" className="rounded-md bg-slate-50 p-4 ring-1 ring-slate-200 hover:ring-brand-600"><p className="text-2xl">🔧</p><p className="font-semibold">{t("contact.repair")}</p><p>{t("contact.repairText")}</p></Link>
        <Link href="/bulk-quote" className="rounded-md bg-slate-50 p-4 ring-1 ring-slate-200 hover:ring-brand-600"><p className="text-2xl">💼</p><p className="font-semibold">{t("contact.quote")}</p><p>{t("contact.quoteText")}</p></Link>
      </div>
      {company.address && (
        <div className="rounded-md bg-slate-50 p-4 ring-1 ring-slate-200">
          <p className="text-2xl">📍</p>
          <p className="font-semibold">{t("contact.address")}</p>
          <p className="whitespace-pre-line">{company.companyName}{"\n"}{company.address}</p>
        </div>
      )}
      <p>{t("contact.hours")}</p>
    </InfoPage>
  );
}
