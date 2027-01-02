import { Suspense } from "react";
import { getSeoPages } from "@/lib/seo-pages";
import { SeoPagesList } from "@/components/admin/seo/SeoPagesList";

// Admin → SEO → Pages. The list and each page's built-in title are public text; what is saved is read and
// written in the browser with the admin's own login.
export default function SeoPagesPage() {
  return <Suspense fallback={<div className="h-64 animate-pulse rounded-md bg-slate-100" />}><Pages /></Suspense>;
}

async function Pages() {
  return <SeoPagesList pages={await getSeoPages()} />;
}
