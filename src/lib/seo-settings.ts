// Admin → SEO settings (site_content key "seo"): the homepage title and description Google shows, and the
// verification codes for Google Search Console and Bing Webmaster Tools, and the Google Tag Manager container.
// Empty = the built-in default.
export type EngineTag = { name: string; code: string };
export type SeoSettings = { title: string; description: string; google: string; bing: string; gtm: string; engines: EngineTag[] };

// Search engines and sites that verify ownership with a <meta name="…" content="CODE"> tag.
export const ENGINE_PRESETS: { name: string; label: string; where: string }[] = [
  { name: "google-site-verification", label: "Google Search Console", where: "Settings → Ownership verification → HTML tag" },
  { name: "msvalidate.01", label: "Bing Webmaster Tools (also Yahoo, DuckDuckGo)", where: "Add site → HTML Meta Tag" },
  { name: "yandex-verification", label: "Yandex Webmaster", where: "Add site → Meta tag" },
  { name: "baidu-site-verification", label: "Baidu Search Resource Platform", where: "Site verification → HTML tag" },
  { name: "naver-site-verification", label: "Naver Search Advisor", where: "Add site → HTML tag" },
  { name: "seznam-wmt", label: "Seznam Webmaster", where: "Verify → meta tag" },
  { name: "p:domain_verify", label: "Pinterest", where: "Settings → Claimed accounts → HTML tag" },
  { name: "facebook-domain-verification", label: "Facebook / Meta Business", where: "Brand safety → Domains → meta tag" },
];

const TAG_NAME = /^[a-z0-9][a-z0-9:._-]{1,59}$/;
const TAG_CODE = /^[A-Za-z0-9_.\-=]{4,200}$/;

// One row: a known or custom meta name + its code. Accepts a pasted <meta name="…" content="…"> tag in the code box.
export function engineTag(rawName: unknown, rawCode: unknown): EngineTag | null {
  const pasted = String(rawCode ?? "").trim();
  const nm = pasted.match(/name\s*=\s*["']([^"']+)["']/i);
  const name = String((nm ? nm[1] : rawName) ?? "").trim().toLowerCase();
  const code = verificationCode(pasted, TAG_CODE);
  return TAG_NAME.test(name) && code ? { name, code } : null;
}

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
export function verificationCode(raw: unknown, ok: RegExp = /^[A-Za-z0-9_\-]{8,120}$/): string {
  const s = String(raw ?? "").trim();
  const m = s.match(/content\s*=\s*["']([^"']+)["']/i);
  const code = (m ? m[1] : s).trim();
  return ok.test(code) ? code : "";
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
    engines: cleanEngines(o),
  };
}

// Bing Webmaster Tools ownership code for pcbdukaan.com (from Add & verify site → HTML Meta Tag).
const BUILT_IN_BING: EngineTag = { name: "msvalidate.01", code: "D45AF9913B5584EF1F8233B18169F76A" };

// The list of verification tags; the older single Google / Bing fields are folded in, one tag per name.
function cleanEngines(o: Record<string, unknown>): EngineTag[] {
  const rows: EngineTag[] = [];
  const add = (t: EngineTag | null) => { if (t && !rows.some((r) => r.name === t.name && r.code === t.code)) rows.push(t); };
  if (Array.isArray(o.engines)) for (const r of o.engines.slice(0, 20)) add(r && typeof r === "object" ? engineTag((r as EngineTag).name, (r as EngineTag).code) : null);
  add(engineTag("google-site-verification", o.google));
  add(engineTag("msvalidate.01", o.bing));
  add(BUILT_IN_BING);   // always on, so Bing Webmaster Tools stays verified whatever is saved in Admin
  return rows.slice(0, 20);
}

// For Next.js metadata: { "<meta name>": code | [codes] }.
export function verificationMeta(seo: SeoSettings): Record<string, string | string[]> {
  const out: Record<string, string[]> = {};
  for (const r of seo.engines) (out[r.name] ??= []).push(r.code);
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length === 1 ? v[0] : v]));
}
