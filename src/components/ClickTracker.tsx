"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

// One listener for the whole site: every "call" (tel:) and WhatsApp link click becomes a GA4 event, wherever
// the link is (header, footer, product, repair and contact pages, chat).
export function ClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const where = location.pathname;
      if (href.startsWith("tel:")) track("call_click", { link_url: href, page_path: where });
      else if (href.startsWith("mailto:")) track("email_click", { page_path: where });
      else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href)) track("whatsapp_click", { page_path: where });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
