import { supabase } from "@/lib/supabase";
import { clientIp } from "@/lib/client-ip";
import { deviceInfo, trafficSource, visitorLocation } from "@/lib/visitor-info";

// The site's VisitTracker posts here (navigator.sendBeacon) when a visitor opens a page, right after
// track_visit has counted the session. Adds location, source and device and stores it with log_visit
// (Admin → Visitors → Analytics). Nothing is sent back; failures are silent.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const hits = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 60_000)) hits.delete(k);
  return list.length > 60;   // a person doesn't open more than a page a second for a minute
}

export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  try {
    const ua = req.headers.get("user-agent") ?? "";
    if (/bot|crawl|spider|slurp|lighthouse|headless|preview|monitor/i.test(ua)) return done;
    if (tooMany(clientIp(req.headers))) return done;
    const text = await req.text();
    if (text.length > 4000) return done;
    const b = JSON.parse(text) as { s?: string; p?: string; r?: string; us?: string; um?: string; uc?: string; w?: number; h?: number };
    if (!b.s || !UUID.test(b.s) || typeof b.p !== "string" || !b.p.startsWith("/")) return done;
    // A real person interacted with the page (scroll, tap, click, key): just mark the visit.
    if (b.h === 1) {
      await supabase.rpc("log_visit", { p_session: b.s, p_path: b.p.slice(0, 200), p_info: { human: true } });
      return done;
    }

    const host = req.headers.get("host") ?? "pcbdukaan.com";
    const info = {
      ...(await visitorLocation(req.headers)),
      ...deviceInfo(ua, typeof b.w === "number" ? b.w : undefined),
      ...trafficSource(typeof b.r === "string" ? b.r : undefined, { source: b.us, medium: b.um, campaign: b.uc }, host),
    };
    await supabase.rpc("log_visit", { p_session: b.s, p_path: b.p.slice(0, 200), p_info: info });
  } catch {
    /* ignore */
  }
  return done;
}
