import Link from "@/i18n/client";
import { getCategories, getCncSettings } from "@/lib/data";
import { FREE_SHIPPING_FROM, formatINR } from "@/lib/format";
import { STORE } from "@/lib/constants";
import { HeaderActions } from "./HeaderActions";
import { CategoryMenu } from "./CategoryMenu";
import { MobileMenu } from "./MobileMenu";
import { SearchBox } from "./SearchBox";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { VisitorCounter } from "./VisitorCounter";
import { getT } from "@/i18n/server";
import { localizePath } from "@/i18n/config";

export async function Header() {
  const [categories, cnc] = await Promise.all([getCategories(), getCncSettings()]);
  const { t, locale } = await getT();
  return (
    <header className="relative z-40">
      {/* Top strip */}
      <div className="bg-slate-900 text-xs text-slate-300">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5">
          <p className="min-w-0 truncate">
            {t("header.strip", { amount: formatINR(FREE_SHIPPING_FROM) })}
          </p>
          <div className="flex shrink-0 items-center gap-4">
            <VisitorCounter />
            <LanguageSwitcher />
            <Link href="/track" className="hidden hover:text-white sm:inline">{t("nav.trackOrder")}</Link>
            {STORE.phone && <a href={`tel:${STORE.phone.replace(/\s/g, "")}`} className="hidden hover:text-white sm:inline">📞 {STORE.phone}</a>}
          </div>
        </div>
      </div>

      {/* Main row */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-1.5 gap-y-3 px-3 py-3 sm:gap-x-4 sm:px-4 lg:flex-nowrap lg:gap-8">
          <MobileMenu categories={categories} showCnc={cnc.enabled} />
          <Logo />
          <form action={localizePath("/products", locale)} method="get" role="search" className="order-last flex w-full lg:order-none lg:flex-1">
            <label htmlFor="search-category" className="sr-only">{t("search.category")}</label>
            <select
              id="search-category"
              name="category"
              defaultValue=""
              className="hidden max-w-44 rounded-l-md border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-700 outline-none md:block"
            >
              <option value="">{t("search.allCategories")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
            <SearchBox placeholder={t("search.placeholder")} label={t("search.label")} />
            <button type="submit" className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-r-md rtl:rounded-l-md rtl:rounded-r-none bg-accent-500 px-5 text-sm font-semibold text-white hover:bg-accent-600" aria-label={t("search.button")}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-3.5-3.5" />
              </svg>
              <span className="hidden sm:inline">{t("search.button")}</span>
            </button>
          </form>
          <HeaderActions />
        </div>
      </div>

      {/* Category nav bar */}
      <nav className="hidden bg-brand-700 text-white lg:block" aria-label={t("nav.main")}>
        <div className="mx-auto flex max-w-7xl items-stretch px-4">
          <CategoryMenu categories={categories} />
          {/* Main sections – clear, stable links help Google pick sitelinks for pcbdukaan.com. */}
          <ul className="flex items-center text-sm font-medium">
            {([
              ["/products", t("nav.shop")],
              ["/products?new=1", t("nav.newArrivals")],
              ["/quick-order", t("nav.quickOrder"), "hidden lg:block"],
              ["/bulk-quote", t("nav.bulkQuote")],
              ["/fault-codes", t("nav.faultCodes")],
              ...(cnc.enabled ? [["/cnc-machines", "CNC compare", "hidden lg:block"]] : []),
              ["/repair-case-studies", t("nav.caseStudies"), "hidden 2xl:block"],
              ["/contact", t("nav.contact")],
            ] as [string, string, string?][]).map(([href, label, only]) => (
              <li key={href} className={only}><Link href={href} className="block whitespace-nowrap px-3 py-3 hover:bg-white/10 xl:px-4">{label}</Link></li>
            ))}
          </ul>
          <Link href="/pcb-repair" className="ml-auto flex items-center gap-1 whitespace-nowrap bg-accent-500 px-4 text-sm font-semibold hover:bg-accent-600">
            🔧 {t("nav.pcbRepair")}
          </Link>
        </div>
      </nav>
    </header>
  );
}
