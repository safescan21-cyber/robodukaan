"use client";

import Link from "@/i18n/client";
import { useState } from "react";
import type { Category } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";
import { siteSections } from "@/lib/site-sections";
import { useAuth } from "./AuthProvider";
import { LogoutButton } from "./LogoutButton";
import { useI18n } from "@/i18n/client";
import { STORE } from "@/lib/constants";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "./ContactNumber";
import { mailHref } from "@/lib/mail-link";

export function MobileMenu({ categories, showCnc = true, showCaseStudies = false }: { categories: Category[]; showCnc?: boolean; showCaseStudies?: boolean }) {
  const [open, setOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const { t } = useI18n();


  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="rounded-md p-1 hover:bg-white/30 lg:hidden" aria-label={t("menu.open")}>
        <svg viewBox="0 0 24 24" className="h-7 w-7 text-slate-900" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("menu.label")}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 flex w-80 max-w-[85%] flex-col overflow-y-auto bg-white shadow-xl" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
            <div className="flex items-center justify-between bg-brand-700 px-4 py-3 text-white">
              <span className="font-semibold">{user ? t("menu.myStore") : t("menu.welcome")}</span>
              <button onClick={() => setOpen(false)} aria-label={t("menu.close")} className="text-2xl leading-none">×</button>
            </div>
            <div className="flex gap-2 border-b border-slate-200 p-4 text-sm">
              {user ? (
                <>
                  <Link href="/account" className="flex-1 rounded-md bg-brand-600 py-2 text-center font-semibold text-white">{t("account.my")}</Link>
                  {isAdmin && <Link href="/admin" className="flex-1 rounded-md bg-slate-900 py-2 text-center font-semibold text-white">Admin</Link>}
                </>
              ) : (
                <>
                  <Link href="/login" className="flex-1 rounded-md bg-brand-600 py-2 text-center font-semibold text-white">{t("auth.login")}</Link>
                  <Link href="/register" className="flex-1 rounded-md py-2 text-center font-semibold text-brand-700 ring-1 ring-brand-600">{t("auth.register")}</Link>
                </>
              )}
            </div>
            {(STORE.phone || STORE.whatsapp || STORE.email) && (
              // One tap to call, WhatsApp or email the shop (number set in lib/constants.ts).
              <div className="flex gap-2 border-b border-slate-200 p-4 text-sm">
                {STORE.whatsapp && <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#25D366] py-2 font-semibold text-white"><WhatsAppIcon className="h-5 w-5" /><span dir="ltr">{STORE.phone || `+${STORE.whatsapp}`}</span></a>}
                {STORE.phone && <a href={`tel:${STORE.phone.replace(/\s/g, "")}`} className="inline-flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3 py-2 font-semibold text-white" aria-label={`${t("contact.call")} ${STORE.phone}`}><PhoneIcon className="h-4 w-4" />{t("contact.call")}</a>}
                {STORE.email && <a href={mailHref()} className="inline-flex items-center justify-center gap-1.5 rounded-md bg-white px-3 py-2 font-semibold text-brand-700 ring-1 ring-brand-600" aria-label={`${t("email.us")} ${STORE.email}`}><MailIcon className="h-4 w-4" />{t("email.short")}</a>}
              </div>
            )}
            <p className="px-4 pt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">{t("footer.categories")}</p>
            <ul className="py-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-brand-50">
                    <CategoryIcon name={c.icon} className="h-5 w-5 text-brand-600" />
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
            {siteSections(t, { showCnc, showCaseStudies }).map((sec) => (
              <div key={sec.key} className="border-t border-slate-200 py-2">
                <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{sec.icon} {sec.title}</p>
                <ul className="text-sm">
                  {sec.items.map((it) => (
                    <li key={it.href + it.label}><Link href={it.href} className="flex items-center gap-3 px-4 py-2.5 hover:bg-brand-50"><span aria-hidden="true">{it.icon}</span>{it.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <ul className="border-t border-slate-200 py-2 text-sm">
              <li><Link href="/wishlist" className="block px-4 py-2.5 hover:bg-brand-50">{t("nav.wishlist")}</Link></li>
              <li><Link href="/site-map" className="block px-4 py-2.5 hover:bg-brand-50">{t("nav.sitemap")}</Link></li>
              {user && <li><LogoutButton className="w-full px-4 py-2.5 text-left font-semibold text-red-600 hover:bg-red-50" icon={false} /></li>}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
