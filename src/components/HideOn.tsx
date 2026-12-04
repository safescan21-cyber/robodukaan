"use client";

import { usePathname } from "next/navigation";

// Hides its children on private / checkout pages (admin, account, cart, checkout).
export function HideOn({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "";
  return /^\/(?:[a-z]{2}\/)?(admin|account|cart|checkout|order-success|vendor)(\/|$)/.test(path) ? null : <>{children}</>;
}
