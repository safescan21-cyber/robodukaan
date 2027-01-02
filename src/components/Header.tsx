import Link from "@/i18n/client";
import { getShopCategories, getCncSettings, hasBlogPosts, hasCaseStudies } from "@/lib/data";
import { FREE_SHIPPING_FROM, formatINR } from "@/lib/format";
import { ContactNumber } from "./ContactNumber";
import { HeaderActions } from "./HeaderActions";
import { CategoryMenu } from "./CategoryMenu";
import { MobileMenu } from "./MobileMenu";
import { SearchBox } from "./SearchBox";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { VisitorCounter } from "./VisitorCounter";
import { NavSections } from "./NavSections";
import { siteSections } from "@/lib/site-sections";
import { getT } from "@/i18n/server";
import { localizePath } from "@/i18n/config";

export async function Header() {
  const [categories, cnc, showCaseStudies, showBlog] = await Promise.all([getShopCategories(), getCncSettings(), hasCaseStudies(), hasBlogPosts()]);
  const { t, locale } = await getT();
  return (
    <header className="relative z-40">
      {/* Top strip */}
      <div className="bg-bhagwa-800 text-xs text-orange-50">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5">
          {/* On phones the text may wrap to two lines instead of being cut off. */}
          <p className="min-w-0 leading-snug sm:truncate">
            {t("header.strip", { amount: formatINR(FREE_SHIPPING_FROM) })}
          </p>
          <div className="flex shrink-0 items-center gap-4">
            {/* Visitor counter only from tablet width up: on phones it pushed the delivery text off screen
                (on phones it's shown in the footer instead). */}
            <span className="hidden sm:inline-flex"><VisitorCounter /></span>
            <LanguageSwitcher />
            <Link href="/track" className="hidden hover:text-white sm:inline">{t("nav.trackOrder")}</Link>
            <ContactNumber className="hidden font-semibold text-white sm:inline-flex" iconClass="h-3.5 w-3.5" />
          </div>
        </div>
      </div>

      {/* Main row */}
      <div className="border-b border-bhagwa-600 bg-bhagwa-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-1.5 gap-y-3 px-3 py-3 sm:gap-x-4 sm:px-4 lg:flex-nowrap lg:gap-8">
          <MobileMenu categories={categories} showCnc={cnc.enabled} showCaseStudies={showCaseStudies} showBlog={showBlog} />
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
            <button type="submit" className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-r-md rtl:rounded-l-md rtl:rounded-r-none bg-brand-800 px-5 text-sm font-semibold text-white hover:bg-brand-900" aria-label={t("search.button")}>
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
      <nav className="hidden bg-bhagwa-700 text-white lg:block" aria-label={t("nav.main")}>
        <div className="mx-auto flex max-w-7xl items-stretch px-4">
          <CategoryMenu categories={categories} />
          {/* Three parts of the site – Shop, Repair & Support, Learn & Fix – plus Contact. */}
          <NavSections sections={siteSections(t, { showCnc: cnc.enabled, showCaseStudies, showBlog })} />
          <Link href="/contact" className="flex items-center whitespace-nowrap px-4 py-3 text-sm font-medium hover:bg-white/10">{t("nav.contact")}</Link>
          <Link href="/pcb-repair" className="ml-auto flex items-center gap-1 whitespace-nowrap bg-brand-800 px-4 text-sm font-semibold hover:bg-brand-900">
            🔧 {t("nav.pcbRepair")}
          </Link>
        </div>
      </nav>
    </header>
  );
}
