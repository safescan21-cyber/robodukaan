"use client";

import { Suspense } from "react";
import Link from "@/i18n/client";
import { usePathname } from "next/navigation";
import { stripLocale } from "@/i18n/config";

const TABS = [
  { href: "/admin/seo/products", label: "Products" },
  { href: "/admin/seo/pages", label: "Pages" },
  { href: "/admin/seo/posts", label: "Posts" },
  { href: "/admin/seo/settings", label: "Settings" },
];

function Tabs() {
  const pathname = stripLocale(usePathname());
  return (
    <nav aria-label="SEO sections" className="flex flex-wrap gap-1 border-b border-slate-200">
      {TABS.map((x) => (
        <Link key={x.href} href={x.href} aria-current={pathname === x.href ? "page" : undefined}
          className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${pathname === x.href ? "border-brand-600 text-brand-700" : "border-transparent text-slate-600 hover:text-slate-900"}`}>
          {x.label}
        </Link>
      ))}
    </nav>
  );
}

export const SeoTabs = () => <Suspense fallback={<div className="h-10" />}><Tabs /></Suspense>;
