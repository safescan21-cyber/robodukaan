import { stat } from "node:fs/promises";
import { open, type CityResponse, type Reader } from "maxmind";
import { clientIp, isCloudflareIp } from "./client-ip";

// Works out where a visitor is, how they found the shop and what they use – for Admin → Visitors.
// The IP address is only used for the location lookup here; it is never stored.
//
// Location, in this order:
// 1. Cloudflare's visitor-location headers (country always; city/state when "Add visitor location
//    headers" is on in Cloudflare → Rules → Transform Rules → Managed Transforms). Trusted only when the
//    request really came through Cloudflare.
// 2. The free DB-IP "IP to City Lite" database on this server (deploy/ensure-geoip.sh downloads it and
//    refreshes it every month). Licence CC BY 4.0 – credited on the admin page.

export type VisitInfo = {
  country_code?: string; country?: string; region?: string; city?: string;
  device?: string; browser?: string; os?: string;
  source?: string; referrer_host?: string; utm_source?: string; utm_medium?: string; utm_campaign?: string;
};

const GEOIP_DB = process.env.GEOIP_DB || "/var/lib/robodukaan/geoip/dbip-city-lite.mmdb";
let reader: Reader<CityResponse> | null = null;
let readerMtime = 0;
let checkedAt = 0;

async function geoReader() {
  if (Date.now() - checkedAt < 3_600_000) return reader;   // look for a newer file at most once an hour
  checkedAt = Date.now();
  try {
    const m = (await stat(GEOIP_DB)).mtimeMs;
    if (!reader || m !== readerMtime) {
      reader = await open<CityResponse>(GEOIP_DB, { cache: { max: 5000 } });
      readerMtime = m;
    }
  } catch {
    reader = null;   // not downloaded yet – Cloudflare's country is still used
  }
  return reader;
}

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
function countryName(code?: string) {
  if (!code || !/^[A-Z]{2}$/.test(code)) return undefined;
  try { return countryNames.of(code); } catch { return undefined; }
}

const clean = (s: string | null | undefined, n = 80) => {
  if (!s) return undefined;
  let v = s;
  try { v = decodeURIComponent(s); } catch { /* keep as is */ }
  v = v.replace(/[\u0000-\u001f<>]/g, "").trim();
  return v ? v.slice(0, n) : undefined;
};

export async function visitorLocation(headers: Headers): Promise<Pick<VisitInfo, "country_code" | "country" | "region" | "city">> {
  const peer = headers.get("x-real-ip")?.trim() || "";
  const viaCf = !!peer && isCloudflareIp(peer);
  const out: Pick<VisitInfo, "country_code" | "country" | "region" | "city"> = {};
  if (viaCf) {
    const cc = headers.get("cf-ipcountry")?.toUpperCase();
    if (cc && /^[A-Z]{2}$/.test(cc) && cc !== "XX" && cc !== "T1") out.country_code = cc;
    out.city = clean(headers.get("cf-ipcity"));
    out.region = clean(headers.get("cf-region"));
  }
  if (!out.city) {
    const ip = clientIp(headers);
    const r = ip && ip !== "local" ? await geoReader() : null;
    const g = r ? r.get(ip) : null;
    if (g) {
      const code = g.country?.iso_code;
      // Use DB-IP only when it agrees with Cloudflare's country (or Cloudflare gave none).
      if (!out.country_code || out.country_code === code) {
        out.country_code = code ?? out.country_code;
        out.city = g.city?.names?.en ?? out.city;
        out.region = g.subdivisions?.[0]?.names?.en ?? out.region;
      }
    }
  }
  out.country = countryName(out.country_code);
  return out;
}

// Device, browser and operating system from the browser's User-Agent text.
export function deviceInfo(ua: string, screenWidth?: number): Pick<VisitInfo, "device" | "browser" | "os"> {
  const tablet = /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua);
  const mobile = !tablet && /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone|Opera Mini/i.test(ua);
  const device = tablet ? "Tablet" : mobile ? "Mobile" : screenWidth && screenWidth < 700 ? "Mobile" : "Desktop";
  const browser =
    /SamsungBrowser/i.test(ua) ? "Samsung Internet" :
    /UCBrowser|UCWEB/i.test(ua) ? "UC Browser" :
    /OPR\/|Opera/i.test(ua) ? "Opera" :
    /Edg\//i.test(ua) ? "Edge" :
    /FBAN|FBAV|FB_IAB/i.test(ua) ? "Facebook app" :
    /Instagram/i.test(ua) ? "Instagram app" :
    /CriOS|Chrome\//i.test(ua) ? "Chrome" :
    /FxiOS|Firefox\//i.test(ua) ? "Firefox" :
    /Safari\//i.test(ua) ? "Safari" : "Other";
  const os =
    /Windows/i.test(ua) ? "Windows" :
    /iPhone|iPad|iPod/i.test(ua) ? "iOS" :
    /Android/i.test(ua) ? "Android" :
    /Mac OS X|Macintosh/i.test(ua) ? "macOS" :
    /CrOS/i.test(ua) ? "ChromeOS" :
    /Linux/i.test(ua) ? "Linux" : "Other";
  return { device, browser, os };
}

// First match wins, so the more specific Google hosts come before Google search.
const SOURCES: [RegExp, string][] = [
  [/^com\.google\.android\.gm$/, "Email"], [/(^|\.)gemini\.google\.com$/, "Gemini"], [/(^|\.)(mail\.google\.com|outlook\.|mail\.yahoo\.)/, "Email"],
  [/(^|\.)google\./, "Google"], [/(^|\.)bing\.com$/, "Bing"], [/(^|\.)yahoo\./, "Yahoo"], [/duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)yandex\./, "Yandex"], [/(^|\.)baidu\.com$/, "Baidu"], [/(^|\.)ecosia\.org$/, "Ecosia"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"], [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"], [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"], [/(^|\.)(twitter\.com|t\.co|x\.com)$/, "X (Twitter)"],
  [/(^|\.)pinterest\./, "Pinterest"], [/(^|\.)reddit\.com$/, "Reddit"], [/(^|\.)t\.me$|telegram/, "Telegram"],
  [/(^|\.)(chatgpt\.com|openai\.com)$/, "ChatGPT"], [/perplexity\.ai$/, "Perplexity"], [/(^|\.)claude\.ai$/, "Claude"],
  [/(^|\.)indiamart\.com$/, "IndiaMART"], [/(^|\.)justdial\.com$/, "Justdial"],
];

// How the visitor found the shop: campaign tags first, then the page they came from, else "Direct".
export function trafficSource(referrer: string | undefined, utm: { source?: string; medium?: string; campaign?: string }, ownHost: string): Pick<VisitInfo, "source" | "referrer_host" | "utm_source" | "utm_medium" | "utm_campaign"> {
  const utm_source = clean(utm.source), utm_medium = clean(utm.medium), utm_campaign = clean(utm.campaign, 120);
  let referrer_host: string | undefined;
  try {
    const h = referrer ? new URL(referrer).hostname.toLowerCase().replace(/^www\./, "") : "";
    const own = ownHost.toLowerCase().replace(/^www\./, "").split(":")[0];
    if (h && h !== own && !h.endsWith(`.${own}`) && h !== "pcbdukaan.com") referrer_host = h.slice(0, 120);
  } catch { /* not a URL */ }
  let source = referrer_host ? SOURCES.find(([re]) => re.test(referrer_host!))?.[1] ?? referrer_host : undefined;
  if (utm_source) {
    const u = utm_source.toLowerCase();
    source = SOURCES.find(([re]) => re.test(u) || re.test(`${u}.com`))?.[1] ?? (u === "whatsapp" || u === "wa" ? "WhatsApp" : utm_source);
    if (/^(cpc|ppc|paid)/i.test(utm_medium ?? "")) source = `${source} Ads`;
  }
  return { source: source ?? "Direct", referrer_host, utm_source, utm_medium, utm_campaign };
}
