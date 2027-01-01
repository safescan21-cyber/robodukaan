import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { VisitTracker } from "@/components/VisitTracker";
import { ClickTracker } from "@/components/ClickTracker";
import { CartProvider } from "@/components/CartProvider";
import { WishlistProvider } from "@/components/WishlistProvider";
import { CompareProvider } from "@/components/CompareProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SiteStrips } from "@/components/SiteStrips";
import { HideOn } from "@/components/HideOn";
import { ChatLoader } from "@/components/ChatLoader";
import { JsonLd } from "@/components/JsonLd";
import { SELLER, STORE } from "@/lib/constants";
import { I18nProvider } from "@/i18n/client";
import { LOCALES, LOCALE_TAGS, RTL_LOCALES, isLocale, isSearchLocale } from "@/i18n/config";
import { getDictionary, getT } from "@/i18n/server";
import { getSeoSettings } from "@/lib/data";
import Script from "next/script";
import { DEFAULT_GTM, verificationMeta } from "@/lib/seo-settings";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  // Admin → SEO settings: the owner's own English title/description win; other languages keep their translation.
  const seo = await getSeoSettings();
  const title = (locale === "en" && seo.title) || t("meta.title");
  const description = (locale === "en" && seo.description) || t("meta.description");
  return {
    metadataBase: new URL(SITE),
    // Google search shows the PNG/ICO favicon (multiple of 48 px) next to results.
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
        { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    },
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      siteName: "PCBDukaan",
      locale: LOCALE_TAGS[locale].replace("-", "_"),
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t("meta.ogAlt") }],
    },
    twitter: { card: "summary_large_image" },
    title: { default: title, template: "%s | PCBDukaan" },
    description,
    // Admin → SEO settings → search engine verification: one <meta name="…" content="…"> per row.
    ...(seo.engines.length ? { verification: { other: verificationMeta(seo) } } : {}),
    // French, Urdu, Korean, Japanese, Chinese: visitors can still use them, search engines skip them (see SEARCH_LOCALES).
    ...(isSearchLocale(locale) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  return (
    <html lang={LOCALE_TAGS[lang]} dir={RTL_LOCALES.includes(lang) ? "rtl" : "ltr"}>
      <body className="flex min-h-screen flex-col bg-slate-100 font-sans text-slate-900 antialiased">
        <Suspense><TagManager /></Suspense>
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "Organization",
              "@id": `${SITE}/#organization`,
              name: STORE.name,
              ...(SELLER.companyName ? { legalName: SELLER.companyName } : {}),
              url: SITE,
              logo: { "@type": "ImageObject", url: `${SITE}/logo-512.png`, width: 512, height: 512 },
              image: `${SITE}/og.png`,
              email: STORE.email,
              ...(STORE.phone ? { telephone: STORE.phone } : {}),
              contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: STORE.email, areaServed: "IN", availableLanguage: ["English", "Hindi"] },
              areaServed: { "@type": "Country", name: "India" },
              knowsAbout: ["Industrial PCB repair", "VFD repair", "SMPS repair", "PLC repair", "Industrial control boards", "Power supplies", "Load cells", "Industrial sensors"],
            },
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": `${SITE}/#website`,
              name: STORE.name,
              alternateName: ["PCB Dukaan", "pcbdukaan.com"],
              url: SITE,
              inLanguage: ["en-IN", "hi-IN"],
              publisher: { "@id": `${SITE}/#organization` },
            },
          ]}
        />
        <I18nProvider locale={lang} dict={dict}>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
               <CompareProvider>
                <div className="print:hidden"><Header /></div>
                <main className="flex-1">{children}</main>
                <div className="mt-16 print:hidden"><Suspense fallback={null}><HideOn><SiteStrips /></HideOn></Suspense></div>
                <div className="print:hidden"><Footer /><ChatLoader /></div>
                <Suspense fallback={null}><VisitTracker /><ClickTracker /></Suspense>
               </CompareProvider>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}

// Google Tag Manager (Admin → SEO settings → Tag Manager; "off" there switches it off). Loaded after the page
// is interactive so it never slows the first view; not on the admin panel.
async function TagManager() {
  const seo = await getSeoSettings();
  const id = seo.gtm === "off" ? "" : seo.gtm || DEFAULT_GTM;
  if (!/^GTM-[A-Z0-9]{4,12}$/.test(id)) return null;
  return (
    <Script id="gtm" strategy="afterInteractive">
      {`if(!location.pathname.match(/^\\/(?:[a-z]{2}\\/)?admin(?:\\/|$)/)){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');}`}
    </Script>
  );
}
