// LocalBusiness structured data for the home and repair pages (PCBDukaan SEO guide, section 4).
// Only details the site already shows publicly: name, website, phone, email, India-wide service.
// No star rating here: Google ignores review counts a business marks up about itself, so the Google rating
// stays as text on the page (Admin → Repair promises) and is not sent as aggregateRating.
// No street address either, because the site doesn't show one; add it here once it is shown on the Contact page.
import { STORE } from "./constants";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

export const BUSINESS_ID = `${SITE}/#business`;

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: STORE.name,
    url: `${SITE}/`,
    logo: `${SITE}/logo-512.png`,
    image: `${SITE}/og.png`,
    ...(STORE.phone ? { telephone: STORE.phone } : {}),
    email: STORE.email,
    areaServed: { "@type": "Country", name: "India" },
    currenciesAccepted: "INR",
    parentOrganization: { "@id": `${SITE}/#organization` },
  };
}

// The provider of a repair service: points to the LocalBusiness above.
export const businessRef = { "@type": "LocalBusiness", "@id": BUSINESS_ID, name: STORE.name, url: `${SITE}/` };
