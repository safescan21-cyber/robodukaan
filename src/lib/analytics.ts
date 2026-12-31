// Conversion events for Google Analytics 4 (SEO guide §3 "GA4 conversion tracking"). They go into the Google Tag
// Manager dataLayer (container GTM-PCJQXXCQ); GTM sends them to GA4 (G-FCSCRMWEBM) once a "GA4 Event" tag with a
// Custom Event trigger for these names is published. Never throws; does nothing on the server or in admin pages.
export type TrackEvent = "repair_form_submit" | "whatsapp_click" | "email_click" | "call_click" | "add_to_cart" | "request_price_submit" | "quote_request_submit";

type DL = { dataLayer?: Record<string, unknown>[] };

export function track(event: TrackEvent, params: Record<string, unknown> = {}) {
  try {
    if (typeof window === "undefined" || /^\/(?:[a-z]{2}\/)?admin(?:\/|$)/.test(location.pathname)) return;
    const w = window as unknown as DL;
    w.dataLayer = w.dataLayer || [];
    // GA4 e-commerce events need the previous "ecommerce" object cleared first.
    if ("ecommerce" in params) w.dataLayer.push({ ecommerce: null });
    w.dataLayer.push({ event, ...params });
  } catch {
    /* analytics must never break the page */
  }
}
