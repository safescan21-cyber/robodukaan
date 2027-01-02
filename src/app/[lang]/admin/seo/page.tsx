"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/client";

// Admin → SEO opens on Products.
export default function SeoIndex() {
  const router = useRouter();
  useEffect(() => { router.replace("/admin/seo/products"); }, [router]);
  return <div className="h-64 animate-pulse rounded-md bg-slate-100" />;
}
