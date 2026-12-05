// The site in three parts – Shop, Repair & Support, Learn. One list used by the top menu, phone menu,
// footer and the homepage, so they always match.
type T = (key: string, vars?: Record<string, string | number>) => string;

export type SectionItem = { href: string; label: string; desc: string; icon: string };
export type SiteSection = { key: "shop" | "support" | "learn"; title: string; icon: string; intro: string; cta: { href: string; label: string }; items: SectionItem[] };

export function siteSections(t: T, opts: { showCnc: boolean }): SiteSection[] {
  return [
    {
      key: "shop", title: t("nav.shop"), icon: "🛒",
      intro: "Industrial PCBs, SMPS, drive boards, PLC modules, sensors and spares – GST invoice and cash on delivery.",
      cta: { href: "/products", label: "Browse all products" },
      items: [
        { href: "/products", label: "All products", desc: "Search and filter the full catalogue", icon: "📦" },
        { href: "/products?new=1", label: t("nav.newArrivals"), desc: "Latest parts in stock", icon: "✨" },
        { href: "/quick-order", label: t("nav.quickOrder"), desc: "Paste a parts list, order in one go", icon: "⚡" },
        { href: "/bulk-quote", label: t("nav.bulkQuote"), desc: "Prices for 10+ pieces and projects", icon: "💼" },
        { href: "/replacement-finder", label: t("nav.finder"), desc: "Find an equivalent by part number", icon: "🔁" },
        { href: "/compare", label: "Compare products", desc: "Specs side by side", icon: "⚖️" },
        { href: "/track", label: t("nav.trackOrder"), desc: "Where is my order?", icon: "🚚" },
      ],
    },
    {
      key: "support", title: "Repair & Support", icon: "🔧",
      intro: "Component-level repair of drives, PLCs, HMIs and power supplies – free photo check, tested and warrantied.",
      cta: { href: "/pcb-repair#repair-form", label: "Get a free repair quote" },
      items: [
        { href: "/pcb-repair", label: t("nav.pcbRepairService"), desc: "How it works, prices and warranty", icon: "🔧" },
        { href: "/pcb-repair/vfd-drive-repair", label: "VFD / AC drive repair", desc: "Power boards, IGBT, control cards", icon: "⚙️" },
        { href: "/pcb-repair/servo-drive-repair", label: "Servo drive repair", desc: "Amplifiers, encoder interfaces", icon: "🎯" },
        { href: "/pcb-repair/plc-repair", label: "PLC repair", desc: "CPU, power and I/O modules", icon: "🧠" },
        { href: "/pcb-repair/smps-repair", label: "SMPS repair", desc: "DIN-rail and machine power supplies", icon: "🔌" },
        { href: "/pcb-repair/hmi-repair", label: "HMI repair", desc: "Touch, display and comms faults", icon: "🖥️" },
        { href: "/track", label: "Track a repair", desc: "Status of your board", icon: "📍" },
        { href: "/repair-case-studies", label: t("nav.caseStudies"), desc: "Real repairs we have done", icon: "📝" },
        { href: "/contact", label: t("nav.contact"), desc: "Email, phone and address", icon: "☎️" },
      ],
    },
    {
      key: "learn", title: "Learn & Fix", icon: "📘",
      intro: "Find what an error code means and what to check first – free guides for maintenance teams.",
      cta: { href: "/fault-codes", label: "Look up an error code" },
      items: [
        { href: "/fault-codes", label: t("nav.faultCodes"), desc: "900+ VFD, servo, PLC and HMI codes", icon: "⚠️" },
        { href: "/electrical-faults", label: "Electrical faults", desc: "MCB tripping, earthing, motors", icon: "⚡" },
        { href: "/repair-guides", label: t("nav.repairGuides"), desc: "Step-by-step board checks", icon: "🛠️" },
        { href: "/pcb-design", label: t("nav.pcbDesign"), desc: "12 free PCB design lessons", icon: "📐" },
        { href: "/pcb-repair-course", label: t("nav.repairCourse"), desc: "Hands-on repair training", icon: "🎓" },
        ...(opts.showCnc ? [{ href: "/cnc-machines", label: "CNC machine comparison", desc: "Compare VMC, HMC and lathe specs", icon: "🏭" }] : []),
      ],
    },
  ];
}
