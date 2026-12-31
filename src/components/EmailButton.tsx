"use client";

import { useI18n } from "@/i18n/client";
import { mailHref } from "@/lib/mail-link";
import { MailIcon } from "./ContactNumber";

// "Email us" beside "Ask on WhatsApp": opens the visitor's mail app with the shop's address and a subject
// filled in (hidden when STORE.email in lib/constants.ts is empty).
export function EmailButton({ subject, extra, className = "" }: { subject?: string; extra?: string; className?: string }) {
  const { t } = useI18n();
  const href = mailHref(subject, extra);
  if (!href) return null;
  return (
    <a href={href}
      className={`flex w-full items-center justify-center gap-2 rounded-md border border-brand-600 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50 ${className}`}>
      <MailIcon className="h-5 w-5" />
      {t("email.us")}
    </a>
  );
}
