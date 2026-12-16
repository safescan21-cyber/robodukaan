"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getSupabase } from "@/lib/supabase-browser";

// Counts visitors for Admin → Visitors and records which products logged-in customers look at
// (database function track_visit, update 020). One id per browser tab session – nothing is kept after
// the tab is closed. Bots and automated browsers are skipped. Failures are silent.
const BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview|monitor/i;

// Where this visit came from: the referring page and campaign tags of the first page, kept for the session.
function origin() {
  try {
    const saved = sessionStorage.getItem("pd_from");
    if (saved) return JSON.parse(saved) as Record<string, string>;
    const q = new URLSearchParams(location.search);
    const o = { r: document.referrer, us: q.get("utm_source") ?? "", um: q.get("utm_medium") ?? "", uc: q.get("utm_campaign") ?? "" };
    sessionStorage.setItem("pd_from", JSON.stringify(o));
    return o;
  } catch {
    return {};
  }
}

// Page view with location, source and device for Admin → Visitors → Analytics (worked out on the server).
function logPage(id: string, path: string) {
  try {
    const body = JSON.stringify({ s: id, p: path, w: window.innerWidth, ...origin() });
    if (!navigator.sendBeacon?.("/api/visit", new Blob([body], { type: "text/plain" }))) {
      fetch("/api/visit", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  } catch { /* ignore */ }
}

// Marks the visit as a real person (Admin → Visitors) on the first scroll, tap, click or key press.
// Once per session; bots that only load pages never send it.
function watchForPerson(id: string, path: () => string) {
  try { if (sessionStorage.getItem("pd_human") === id) return () => {}; } catch { return () => {}; }
  const events = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"] as const;
  const mark = (e: Event) => {
    if (!e.isTrusted) return;                       // ignore events made by scripts
    if (e.type === "scroll" && window.scrollY < 50) return;
    stop();
    try { sessionStorage.setItem("pd_human", id); } catch { /* ignore */ }
    const body = JSON.stringify({ s: id, p: path(), h: 1 });
    if (!navigator.sendBeacon?.("/api/visit", new Blob([body], { type: "text/plain" }))) {
      fetch("/api/visit", { method: "POST", body, keepalive: true }).catch(() => {});
    }
  };
  const stop = () => events.forEach((ev) => window.removeEventListener(ev, mark, true));
  events.forEach((ev) => window.addEventListener(ev, mark, { capture: true, passive: true }));
  return stop;
}

function sessionId() {
  try {
    let id = sessionStorage.getItem("pd_visit");
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem("pd_visit", id); }
    return id;
  } catch {
    return null;
  }
}

export function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (typeof navigator === "undefined" || navigator.webdriver || BOT.test(navigator.userAgent)) return;
    const id = sessionId();
    if (!id) return;
    origin();
    let logged = false;
    let stopped = false;
    let stopWatch = () => {};
    const send = () => {
      if (document.visibilityState !== "visible") return;
      getSupabase().rpc("track_visit", { p_session: id, p_path: pathname }).then(({ error }) => {
        // Once per page, after the session is counted (admins and bots never get this far).
        if (!error && !logged) {
          logged = true;
          logPage(id, pathname);
          // The person check waits a moment so the page view arrives first.
          setTimeout(() => { if (!stopped) stopWatch = watchForPerson(id, () => location.pathname); }, 1500);
        }
      }, () => {});
    };
    send();
    const t = setInterval(send, 60_000);
    document.addEventListener("visibilitychange", send);
    return () => { stopped = true; stopWatch(); clearInterval(t); document.removeEventListener("visibilitychange", send); };
  }, [pathname]);
  return null;
}
