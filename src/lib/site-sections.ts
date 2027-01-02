// The site in three parts – Shop, Repair & Support, Learn. One list used by the top menu, phone menu,
// footer and the homepage, so they always match.
type T = (key: string, vars?: Record<string, string | number>) => string;

export type SectionItem = { href: string; label: string; desc: string; icon: string };
export type SiteSection = { key: "shop" | "support" | "learn"; title: string; icon: string; intro: string; cta: { href: string; label: string }; items: SectionItem[] };

export function siteSections(t: T, opts: { showCnc: boolean; showCaseStudies?: boolean; showBlog?: boolean }): SiteSection[] {
  return [
    {
      key: "shop", title: t("nav.shop"), icon: "🛒",
      intro: t("sec.shop.intro"),
      cta: { href: "/products", label: t("sec.shop.cta") },
      items: [
        { href: "/products", label: t("sec.shop.all"), desc: t("sec.shop.allDesc"), icon: "📦" },
        { href: "/products?new=1", label: t("nav.newArrivals"), desc: t("sec.shop.newDesc"), icon: "✨" },
        { href: "/quick-order", label: t("nav.quickOrder"), desc: t("sec.shop.quickDesc"), icon: "⚡" },
        { href: "/bulk-quote", label: t("nav.bulkQuote"), desc: t("sec.shop.bulkDesc"), icon: "💼" },
        { href: "/replacement-finder", label: t("nav.finder"), desc: t("sec.shop.finderDesc"), icon: "🔁" },
        { href: "/compare", label: t("sec.shop.compare"), desc: t("sec.shop.compareDesc"), icon: "⚖️" },
        { href: "/track", label: t("nav.trackOrder"), desc: t("sec.shop.trackDesc"), icon: "🚚" },
      ],
    },
    {
      key: "support", title: t("sec.support.title"), icon: "🔧",
      intro: t("sec.support.intro"),
      cta: { href: "/pcb-repair#repair-form", label: t("sec.support.cta") },
      items: [
        { href: "/pcb-repair", label: t("nav.pcbRepairService"), desc: t("sec.support.serviceDesc"), icon: "🔧" },
        { href: "/pcb-repair/vfd-drive-repair", label: t("sec.support.vfd"), desc: t("sec.support.vfdDesc"), icon: "⚙️" },
        { href: "/pcb-repair/servo-drive-repair", label: t("sec.support.servo"), desc: t("sec.support.servoDesc"), icon: "🎯" },
        { href: "/pcb-repair/plc-repair", label: t("sec.support.plc"), desc: t("sec.support.plcDesc"), icon: "🧠" },
        { href: "/pcb-repair/smps-repair", label: t("sec.support.smps"), desc: t("sec.support.smpsDesc"), icon: "🔌" },
        { href: "/pcb-repair/hmi-repair", label: t("sec.support.hmi"), desc: t("sec.support.hmiDesc"), icon: "🖥️" },
        { href: "/track", label: t("sec.support.track"), desc: t("sec.support.trackDesc"), icon: "📍" },
        // Shown once at least one case study is published (Admin → Case studies).
        ...(opts.showCaseStudies ? [{ href: "/repair-case-studies", label: t("nav.caseStudies"), desc: t("sec.support.casesDesc"), icon: "📝" }] : []),
        { href: "/contact", label: t("nav.contact"), desc: t("sec.support.contactDesc"), icon: "☎️" },
      ],
    },
    {
      key: "learn", title: t("sec.learn.title"), icon: "📘",
      intro: t("sec.learn.intro"),
      cta: { href: "/fault-codes", label: t("sec.learn.cta") },
      items: [
        { href: "/fault-codes", label: t("nav.faultCodes"), desc: t("sec.learn.faultsDesc"), icon: "⚠️" },
        { href: "/electrical-faults", label: t("sec.learn.electrical"), desc: t("sec.learn.electricalDesc"), icon: "⚡" },
        { href: "/repair-guides", label: t("nav.repairGuides"), desc: t("sec.learn.guidesDesc"), icon: "🛠️" },
        // Shown once at least one post is published (Admin → SEO → Posts).
        ...(opts.showBlog ? [{ href: "/blog", label: t("nav.blog"), desc: t("sec.learn.blogDesc"), icon: "📰" }] : []),
        { href: "/pcb-design", label: t("nav.pcbDesign"), desc: t("sec.learn.designDesc"), icon: "📐" },
        { href: "/pcb-repair-course", label: t("nav.repairCourse"), desc: t("sec.learn.courseDesc"), icon: "🎓" },
        ...(opts.showCnc ? [{ href: "/cnc-machines", label: t("sec.learn.cnc"), desc: t("sec.learn.cncDesc"), icon: "🏭" }] : []),
      ],
    },
  ];
}
