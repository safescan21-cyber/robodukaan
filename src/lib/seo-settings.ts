// Admin → SEO settings (site_content key "seo"): the homepage title and description Google shows, and the
// verification codes for Google Search Console and Bing Webmaster Tools, and the Google Tag Manager container.
// Empty = the built-in default.
export type SeoSettings = { title: string; description: string; google: string; bing: string; gtm: string };

// Google Tag Manager container used when Admin → SEO settings has none ("off" there switches it off).
export const DEFAULT_GTM = "GTM-PCJQXXCQ";

// Accepts the container id or the whole snippet Google gives you; "off" = no Tag Manager.
export function gtmId(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (/^off$/i.test(s)) return "off";
  const m = s.toUpperCase().match(/GTM-[A-Z0-9]{4,12}/);
  return m ? m[0] : "";
}

export const SEO_LIMITS = { title: 65, description: 170 };

// Accepts the bare code or the whole <meta ... content="CODE"> tag the console gives you.
export function verificationCode(raw: unknown): string {
  const s = String(raw ?? "").trim();
  const m = s.match(/content\s*=\s*["']([^"']+)["']/i);
  const code = (m ? m[1] : s).trim();
  return /^[A-Za-z0-9_\-]{8,120}$/.test(code) ? code : "";
}

const clip = (raw: unknown, n: number) => String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, n);

export function cleanSeo(v: unknown): SeoSettings {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return {
    title: clip(o.title, SEO_LIMITS.title),
    description: clip(o.description, SEO_LIMITS.description),
    google: verificationCode(o.google),
    bing: verificationCode(o.bing),
    gtm: gtmId(o.gtm),
  };
}
