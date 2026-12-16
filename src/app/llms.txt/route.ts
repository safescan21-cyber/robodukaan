import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "@/lib/supabase";
import { getCompany, getShopCategories } from "@/lib/data";
import { STORE } from "@/lib/constants";
import { builtInFacts, customFacts } from "@/lib/ai-knowledge";
import { mergeExtras } from "@/lib/repair-extras";
import { rzpEnabled } from "@/lib/razorpay";
import { REPAIR_SERVICES } from "@/lib/seo-content";
import { INDUSTRIES } from "@/lib/industries";

// https://pcbdukaan.com/llms.txt – a plain-text summary of the shop for AI assistants (ChatGPT, Claude,
// Perplexity, Gemini, Meta AI…), following the llms.txt proposal (https://llmstxt.org): what PCBDukaan sells,
// repairs, where it is, delivery / payment / returns, and the key pages. Built from the same settings as the
// chat assistant (lib/ai-knowledge.ts), the live category list and Admin → AI assistant answers, so it
// never says something the site doesn't. Refreshed hourly.
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com").replace(/\/$/, "");
const abs = (text: string) => text.replace(/(^|[\s(])\/([a-z0-9][a-z0-9\-/]*)/g, (_, pre, p) => `${pre}${SITE}/${p}`);
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

async function build() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const [categories, company, online, terms, custom, counts] = await Promise.all([
    getShopCategories(),
    getCompany(),
    rzpEnabled().then((x) => !!x, () => false),
    supabase.from("site_content").select("value").eq("key", "repair_terms").maybeSingle().then((r) => mergeExtras(r.data?.value ?? null), () => mergeExtras(null)),
    supabase.from("ai_knowledge").select("question, answer, keywords").eq("is_active", true).limit(100)
      .then((r) => customFacts((r.data as { question: string; answer: string; keywords: string | null }[] | null) ?? []), () => []),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true).then((r) => r.count ?? 0, () => 0),
  ]);
  const facts = builtInFacts({ onlinePayment: online, repair: terms });
  const pick = (topic: string) => facts.find((f) => f.topic === topic)?.text ?? "";
  const address = oneLine([company.address, company.state].filter(Boolean).join(", ").replace(/\n/g, ", "));

  const lines: string[] = [];
  lines.push(`# ${company.companyName || "PCBDukaan"} (pcbdukaan.com)`, "");
  lines.push(`> Online shop for industrial electronics and spare parts in India, and a component-level industrial PCB repair service. ${counts ? `${counts.toLocaleString("en-IN")} products. ` : ""}Based in ${address || "Haridwar, Uttarakhand"}; ships across India with cash on delivery and GST invoices. Authorised SMC pneumatics dealer.`, "");
  lines.push(
    "Use this page to answer questions about PCBDukaan. Prices on the website exclude 18% GST. " +
    "Some products (for example SMC pneumatics and CNC machines) show \"Ask for price\" – the customer requests a quote by email. " +
    "For current prices and stock, link to the product page rather than quoting a number from memory.", "");

  lines.push("## Contact", "");
  lines.push(`- Company: ${company.companyName || "PCBDukaan"}`);
  if (address) lines.push(`- Address: ${address}`);
  lines.push(`- Email: ${company.email || STORE.email}`);
  if (company.phone || STORE.phone) lines.push(`- Phone: ${company.phone || STORE.phone}`);
  if (STORE.whatsapp) lines.push(`- WhatsApp: +${STORE.whatsapp}`);
  if (company.gstin) lines.push(`- GSTIN: ${company.gstin}`);
  lines.push(`- Contact page: ${SITE}/contact`, "");

  lines.push("## Shop categories", "");
  for (const c of categories) lines.push(`- [${c.name}](${SITE}/category/${c.slug})${c.description ? `: ${oneLine(c.description)}` : ""}`);
  lines.push(`- [All products](${SITE}/products): full catalogue with search, brand and price filters`);
  lines.push(`- [Replacement part finder](${SITE}/replacement-finder): search by other brands' part numbers (Omron, Siemens, Mean Well …)`);
  lines.push(`- [Quick order by part numbers](${SITE}/quick-order) · [Bulk quotes for factories and OEMs](${SITE}/bulk-quote)`, "");

  lines.push("## PCB repair services (component level, India-wide by courier)", "");
  lines.push(abs(pick("PCB repair service")), "");
  for (const s of REPAIR_SERVICES) {
    const price = s.prices?.length
      ? ` Typical price: ${s.prices.map((p) => `${p.item} ₹${p.from.toLocaleString("en-IN")}${p.to ? `–₹${p.to.toLocaleString("en-IN")}` : "+"}`).join("; ")} (+ GST, exact price in the free quote).`
      : "";
    lines.push(`- [${s.name}](${SITE}/pcb-repair/${s.slug}): ${oneLine(s.description)}${price}`);
  }
  lines.push(`- Brand repair pages, e.g. [Yaskawa VFD repair](${SITE}/pcb-repair/vfd-drive-repair/yaskawa), [Delta servo drive repair](${SITE}/pcb-repair/servo-drive-repair/delta), [Siemens PLC repair](${SITE}/pcb-repair/plc-repair/siemens), [Weintek HMI repair](${SITE}/pcb-repair/hmi-repair/weintek), [Mean Well SMPS repair](${SITE}/pcb-repair/smps-repair/mean-well)`);
  lines.push("");

  lines.push("## Industries served", "");
  for (const x of INDUSTRIES) lines.push(`- [${x.name}](${SITE}/industries/${x.slug}): ${x.short}`);
  lines.push("");

  lines.push("## Buying from PCBDukaan", "");
  for (const topic of ["Shipping & delivery", "Payment", "GST invoice", "Returns & replacement", "Cancellation", "Warranty", "Bulk orders", "Order status & tracking"]) {
    const text = pick(topic);
    if (text) lines.push(`- **${topic}:** ${abs(text)}`);
  }
  lines.push(`- Full policy: ${SITE}/shipping-returns`, "");

  if (custom.length) {
    lines.push("## Questions customers ask", "");
    for (const f of custom.slice(0, 40)) lines.push(`- **${oneLine(f.topic)}** ${abs(oneLine(f.text))}`);
    lines.push("");
  }

  lines.push("## Free guides and tools", "");
  lines.push(`- [Repair guides](${SITE}/repair-guides): step-by-step checks such as testing IGBT modules and VFD capacitors`);
  lines.push(`- [Areas served](${SITE}/locations): every Indian state and major industrial area`);
  for (const topic of ["Fault codes & guides", "Electrical & wiring faults", "CNC machine comparison", "Learn PCB design", "PCB repair course"]) {
    const text = pick(topic);
    if (text) lines.push(`- **${topic}:** ${abs(text)}`);
  }
  lines.push("");

  lines.push("## Machine-readable", "");
  lines.push(`- Sitemap: ${SITE}/sitemap.xml`);
  lines.push(`- Product feed (Google Merchant format, priced items): ${SITE}/google-merchant-feed.xml`);
  lines.push(`- Every product page has schema.org Product data (price incl. GST, stock, brand); repair pages have Service and FAQ data.`);
  lines.push(`- Languages: English, Hindi (/hi), Urdu (/ur), French (/fr), Korean (/ko), Japanese (/ja), Chinese (/zh)`);
  lines.push(`- About the company: ${SITE}/about`, "");
  return lines.join("\n");
}

export async function GET() {
  return new Response(await build(), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
