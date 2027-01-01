import type { Metadata } from "next";
import Link from "@/i18n/client";
import { InfoPage } from "@/components/InfoPage";
import { STORE } from "@/lib/constants";
import { getCompany } from "@/lib/data";
import { getT, alternatesFor } from "@/i18n/server";

// Terms & conditions of sale. Google Merchant Center checks that a shop has one, next to Shipping & returns.
// The seller name and address come from Admin → Company details.
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("nav.terms"), description: t("meta.terms"), alternates: await alternatesFor("/terms") };
}

export default async function TermsPage() {
  const [{ t }, company] = await Promise.all([getT(), getCompany()]);
  const address = company.address.split("\n").map((l) => l.trim()).filter(Boolean).join(", ");
  // The town on the address's last line ("Haridwar, Uttarakhand" → "Haridwar"), for the courts line.
  const city = (company.address.split("\n").map((l) => l.trim()).filter(Boolean).pop() ?? "").split(",")[0].trim();
  return (
    <InfoPage title={t("nav.terms")}>
      <p>{t("terms.intro")}</p>
      {address && (
        <>
          <h2>{t("terms.sellerTitle")}</h2>
          <p>{t("terms.seller", { company: company.companyName, address })}</p>
        </>
      )}
      <h2>{t("terms.pricesTitle")}</h2>
      <p>{t("terms.prices")}</p>
      <h2>{t("terms.ordersTitle")}</h2>
      <p>{t("terms.orders")}</p>
      <h2>{t("terms.paymentTitle")}</h2>
      <p>{t("terms.payment")}</p>
      <h2>{t("terms.deliveryTitle")}</h2>
      <p>{t("terms.delivery")} <Link href="/shipping-returns" className="font-semibold text-brand-700 underline">{t("nav.shipping")}</Link></p>
      <h2>{t("terms.productsTitle")}</h2>
      <p>{t("terms.products")}</p>
      <h2>{t("terms.liabilityTitle")}</h2>
      <p>{t("terms.liability")}</p>
      <h2>{t("terms.repairsTitle")}</h2>
      <p>{t("terms.repairs")}</p>
      {city && (
        <>
          <h2>{t("terms.lawTitle")}</h2>
          <p>{t("terms.law", { city })}</p>
        </>
      )}
      <h2>{t("terms.contactTitle")}</h2>
      <p>{t("terms.contact", { email: company.email || STORE.email, phone: company.phone || STORE.phone })}</p>
    </InfoPage>
  );
}
