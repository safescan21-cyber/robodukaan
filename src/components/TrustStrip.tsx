import Link from "@/i18n/client";
import { getT } from "@/i18n/server";
import { REPAIR_TERMS } from "@/lib/constants";
import { FREE_SHIPPING_FROM, formatINR } from "@/lib/format";
import { getRepairExtras } from "@/lib/data";

// "Why buy from us" strip for the home and repair pages. Built only from the shop's real settings:
// policies (lib/format, REPAIR_TERMS) and what the admin entered in Admin → Repair promises
// (year founded, boards repaired, Udyam number, Google rating). Nothing is shown that wasn't set.
export async function TrustStrip({ variant = "shop", className = "" }: { variant?: "shop" | "proof"; className?: string }) {
  const [{ t }, x] = await Promise.all([getT(), getRepairExtras()]);
  const year = x.sinceYear ? Number(x.sinceYear) : 0;
  const proof: { icon: string; big: string; small: string; href?: string }[] = [
    // The rating shows only with the Google review link, so visitors (and Google Merchant Center) can check it.
    ...(x.googleRating && x.googleReviewUrl ? [{ icon: "⭐", big: `${x.googleRating}/5`, small: x.googleReviewCount ? t("strip.googleReviews", { n: Number(x.googleReviewCount).toLocaleString("en-IN") }) : t("strip.googleRating"), href: x.googleReviewUrl }] : []),
    ...(x.repairsDone ? [{ icon: "🔧", big: `${Number(x.repairsDone).toLocaleString("en-IN")}+`, small: t("strip.boardsRepaired") }] : []),
    ...(year ? [{ icon: "🏭", big: t("strip.since", { year }), small: t("strip.inBusiness") }] : []),
    ...(x.udyam ? [{ icon: "🇮🇳", big: t("strip.msme"), small: t("strip.udyam") }] : []),
  ];
  const shop = [
    { icon: "🚚", text: t("strip.dispatch") },
    { icon: "💵", text: t("strip.cod") },
    { icon: "🧾", text: t("strip.gst") },
    { icon: "🔄", text: t("strip.replacement") },
    { icon: "📦", text: t("strip.freeShip", { amount: formatINR(FREE_SHIPPING_FROM) }) },
    { icon: "🛡️", text: t("strip.repairWarranty", { n: REPAIR_TERMS.warrantyMonths }) },
  ];
  // "proof": only the numbers row (repair pages already list the promises) – nothing until the admin sets one.
  if (variant === "proof" && proof.length === 0) return null;
  const points = variant === "proof" ? [] : shop;
  return (
    <section aria-label={t("strip.title")} className={`rounded-md bg-white ring-1 ring-slate-200 ${className}`}>
      {proof.length > 0 && (
        <div className={`grid grid-cols-2 divide-slate-100 sm:divide-x ${points.length ? "border-b border-slate-100" : ""} ${proof.length >= 4 ? "sm:grid-cols-4" : proof.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {proof.map((p) => {
            const body = (
              <>
                <p className="text-xl font-extrabold text-slate-900"><span aria-hidden="true">{p.icon}</span> {p.big}</p>
                <p className="text-xs text-slate-500">{p.small}</p>
              </>
            );
            return p.href
              ? <a key={p.small} href={p.href} target="_blank" rel="noopener" className="px-4 py-3 text-center hover:bg-slate-50">{body}</a>
              : <div key={p.small} className="px-4 py-3 text-center">{body}</div>;
          })}
        </div>
      )}
      {points.length > 0 && <ul className="grid grid-cols-2 gap-x-4 gap-y-2 px-4 py-3 text-sm text-slate-700 sm:grid-cols-3 lg:grid-cols-6">
        {points.map((p) => (
          <li key={p.text} className="flex items-start gap-1.5"><span aria-hidden="true">{p.icon}</span><span>{p.text}</span></li>
        ))}
      </ul>}
      {variant === "shop" && (
        <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
          {t("strip.repairLine")} <Link href="/pcb-repair" className="font-semibold text-brand-700 hover:underline">{t("strip.repairLink")}</Link>
        </p>
      )}
    </section>
  );
}
