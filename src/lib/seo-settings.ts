// Admin → SEO settings (site_content key "seo"): the homepage title and description Google shows, and the
// verification codes for Google Search Console and Bing Webmaster Tools. Empty = the built-in default.
export type SeoSettings = { title: string; description: string; google: string; bing: string };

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
  };
}
