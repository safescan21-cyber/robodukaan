// Quick quotations in the website chat. When a customer asks for a price / quote / rate with a quantity
// ("quote 10 pcs 24V 5A SMPS", "S8VK 5 nos ka rate", "10 SMPS 24V 5A and 5 relay 24V"), the chat answers
// instantly with exact figures worked out here – the same rules as the cart and checkout (bulk price breaks,
// delivery free from ₹499, 18% GST on goods + delivery) – instead of letting the small AI model do arithmetic.
// Prices come only from the live catalogue. The same numbers go into the PDF quotation (lib/quote-pdf.ts).
import { STORE } from "./constants";
import { formatINR2, gstFor, GST_RATE, onRequest, shippingFor, FREE_SHIPPING_FROM } from "./format";
import { nextTier, unitPrice, validTiers } from "./pricing";
import { isClearMatch, queryTokens } from "./product-match";

export type QuoteProduct = {
  id?: string; name: string; slug: string; price: number; stock: number; tiers?: unknown; score?: number; lead?: string | null;
  sku?: string | null; hsn?: string | null; image?: string | null; icon?: string | null;
};
export type QuoteLine = { p: QuoteProduct; qty: number; unit: number; amount: number };
export type QuoteTotals = { lines: QuoteLine[]; goods: number; delivery: number; gst: number; total: number };

// Sent to the chat window (header X-Chat-Quote) for the "Add all to cart" and "Download PDF" buttons.
// request: products sold on request (no list price) or not in the shop – the chat shows a short price-request
// form under the answer, so the customer sends the request right there and gets a request number at once.
export type ChatQuote = {
  pdf?: string;
  total?: number;
  items: { productId: string; slug: string; name: string; price: number; tiers?: unknown; qty: number; stock: number; imageUrl: string | null; icon: string }[];
  request?: { productId?: string; name: string; qty: number };
};

const QUOTE_WORDS = /\b(quote|quotation|qtn|quot|rate|rates|price|prices|pricing|cost|costing|estimate|total|how\s+much|kitna|kitne|kitni|daam|dam|bhav|keemat|kimat)\b/i;
const UNIT = "(?:pcs?|pieces?|nos?\\.?|numbers?|units?|qty|quantity|sets?|ea|each|pc\\.?)";
// Words that follow a number but are part of the product, not a quantity: "4 channel relay", "24 V", "3 wire PT100".
const NOT_QTY = "(?:v|vdc|vac|a|amps?|w|watts?|kw|kva|va|ma|mv|hp|mm|cm|m|kg|g|ton|tons|volts?|rpm|mpa|bar|psi|ch|channels?|pins?|ways?|poles?|digits?|wires?|phases?|cores?|ports?|zones?|axis|axes|inch|inches|mah|ah|ohms?|k|uf|mf|pf|nf|bits?|mhz|khz|hz|deg|degrees?|c|f|lines?|rows?|stages?|step|steps|layers?|amp|output|outputs|input|inputs|di|do|ai|ao|slot|slots|speed|speeds|point|points|ft|feet|meter|meters|metre|metres|years?|months?|days?|hours?|hrs?|mins?|minutes?|sec|seconds?|kgs|gm|gms|ltr|litre|litres|liters?|ml)";
const QTY_PATTERNS = [
  new RegExp(`(\\d{1,5})\\s*${UNIT}(?![a-z])`, "i"),             // 10 pcs, 5nos, 2 units
  /\b(?:qty|quantity|qnty|qty\.)\s*[:=\-]?\s*(\d{1,5})\b/i,          // qty 10, quantity: 25
  /\b(\d{1,5})\s*[x×]\s+(?=[a-z])/i,                               // 10 x SMPS
  /\b[x×]\s*(\d{1,5})\b(?!\s*(?:mm|v|a|w|kw|hp|rpm|bar|mpa)\b)/i,  // SMPS x 10
  new RegExp(`^\\s*(\\d{1,4})\\s+(?!${NOT_QTY}\\b)(?=[a-z])`, "i"),  // "10 SMPS 24V" (number first)
  new RegExp(`\\b(?:make\\s+it|change\\s+to|need|want|chahiye|order|for|of|send|buy|require|required)\\s+(\\d{1,5})\\s+(?!${NOT_QTY}\\b)(?=[a-z])`, "i"), // need 2 weighing indicator, for 4 load cell
  new RegExp(`\\b(\\d{1,4})\\s+(?!${NOT_QTY}\\b)(?=[a-z]{3,})`, "i"), // "… 5 smps 24v" anywhere – last resort
];

export function quoteQuantity(text: string): number | null {
  for (const re of QTY_PATTERNS) {
    const m = text.match(re);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 99999) return n;
    }
  }
  return null;
}

// The message without its quantity ("10 pcs", "qty 25", "x 4"), so "100" isn't searched as a product word.
export function stripQuantity(text: string) {
  return QTY_PATTERNS.reduce((t, re) => t.replace(new RegExp(re.source, "gi"), " "), text);
}

// Questions about services (repair price, delivery charge, GST invoice …) go to the normal chat answer.
const NOT_A_PRODUCT = /\b(repair|repairing|service|servicing|shipping|delivery|courier|warranty|return|refund|course|training|class|invoice|emi|installation)\b/i;

// An explicit price / quote question ("quote", "rate", "kitna" …), not about a service.
export function asksPrice(text: string) {
  return !NOT_A_PRODUCT.test(text) && QUOTE_WORDS.test(text);
}

// Chat filler that isn't a product word ("rate batao", "quotation chahiye sir").
const FILLER = new Set("batao bataiye bata btao dijiye dedo dena chaiye chahie chaahiye plz pls sir bhai ji jaldi share list".split(" "));
// The product part of a quote request, without quantity, quote words and filler ("" for "I need a quotation").
export function quoteSubject(text: string) {
  return queryTokens(stripQuantity(text)).filter((w) => !FILLER.has(w)).join(" ");
}

// A quote request = a price/quote word, or a quantity written with a unit (pcs, nos, qty …).
export function wantsQuote(text: string) {
  if (NOT_A_PRODUCT.test(text)) return false;
  return QUOTE_WORDS.test(text) || quoteQuantity(text) !== null;
}

// "10 SMPS 24V 5A and 5 relay 24V, 2 pcs HMI" → one part per product. Only parts that carry a quantity count.
export function quoteParts(text: string): { qty: number; text: string }[] {
  const cleaned = text.replace(new RegExp(QUOTE_WORDS.source, "gi"), " ").replace(/\b(for|of|send|give|me|please|pls|the|a|an|ka|ki|ke)\b/gi, " ");
  return cleaned
    .split(/\s*(?:,|;|\n|\+|&|\band\b|\baur\b|\balso\b)\s*/i)
    .map((part) => ({ qty: quoteQuantity(part), text: stripQuantity(part).replace(/\s+/g, " ").trim() }))
    .filter((p): p is { qty: number; text: string } => p.qty !== null && p.text.length >= 2);
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const money = (v: number) => formatINR2(round2(v));
const pcs = (n: number) => `${n} ${n === 1 ? "piece" : "pcs"}`;
export const quoteDate = () => new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

// Same arithmetic as the cart: bulk price per line, delivery on the whole order, GST on goods + delivery.
export function computeQuote(items: { p: QuoteProduct; qty: number }[]): QuoteTotals {
  const lines = items.map(({ p, qty }) => {
    const unit = unitPrice(p.price, p.tiers, qty);
    return { p, qty, unit, amount: round2(unit * qty) };
  });
  const goods = round2(lines.reduce((s, l) => s + l.amount, 0));
  const delivery = shippingFor(goods);
  const gst = gstFor(goods + delivery);
  return { lines, goods, delivery, gst, total: round2(goods + delivery + gst) };
}

export function quotePdfPath(items: { p: Pick<QuoteProduct, "slug">; qty: number }[]) {
  return `/api/quote-pdf?items=${items.map((i) => `${i.p.slug}:${i.qty}`).join(",")}`;
}

function chatQuote(t: QuoteTotals): ChatQuote {
  return {
    pdf: quotePdfPath(t.lines),
    total: t.total,
    items: t.lines.filter((l) => l.p.id).map((l) => ({
      productId: l.p.id!, slug: l.p.slug, name: l.p.name, price: l.p.price, tiers: l.p.tiers, qty: l.qty,
      stock: l.p.stock, imageUrl: l.p.image ?? null, icon: l.p.icon ?? "chip",
    })),
  };
}

function stockNote(p: QuoteProduct, qty: number) {
  return p.stock <= 0 ? "✕ out of stock" : p.stock < qty ? `⚠ only ${p.stock} in stock` : p.lead ? `🌏 imported to order, dispatched in ${p.lead} working days` : "✓ in stock";
}

// Clear match = the only result, or 2+ search words matched and it beats the next one.
// One product clearly ahead of the others (scores from lib/product-match.ts) → quote it directly.
const clearMatch = (products: QuoteProduct[]) => isClearMatch(products);

function totalsBlock(t: QuoteTotals) {
  return [
    `Goods: ${money(t.goods)}`,
    `Delivery: ${t.delivery ? `${money(t.delivery)} (free from ${money(FREE_SHIPPING_FROM)})` : "Free"}`,
    `GST ${GST_RATE}%: ${money(t.gst)}`,
    `**Total payable: ${money(t.total)}**`,
  ];
}

const FOOTER = (extra = "") => [
  "",
  `Prices as on today, confirmed at checkout. Tap **Add all to cart** to order, or **Download PDF quotation** for your records.${extra}`,
  `Need a quotation on your company name or a bigger quantity? [Request a formal quotation](/bulk-quote) or email ${STORE.email}`,
];

export type QuoteAnswer = { reply: string; products: QuoteProduct[]; quote?: ChatQuote };

// One product (the usual case): full quotation, or a short list of options when the match isn't clear.
export function quickQuote(text: string, products: QuoteProduct[]): QuoteAnswer | null {
  if (!products.length || !wantsQuote(text)) return null;
  const qtyAsked = quoteQuantity(text);
  const qty = qtyAsked ?? 1;
  const top = products[0];

  if (!clearMatch(products)) {
    const options = products.slice(0, 4);
    const rows = options.map((p) => {
      if (onRequest(p)) return `• **${p.name}** · [view](/products/${p.slug})\n  price on request`;
      const t = computeQuote([{ p, qty }]);
      return `• **${p.name}** · [view](/products/${p.slug})\n  ${money(t.lines[0].unit)} each · ${pcs(qty)} = ${money(t.total)} incl. GST${t.delivery ? " & delivery" : ""}${p.stock <= 0 ? " · out of stock" : p.stock < qty ? ` · only ${p.stock} in stock` : ""}`;
    });
    return {
      products: options,
      reply: `🧾 Quick prices for ${pcs(qty)} – a few products match:\n\n${rows.join("\n\n")}\n\nTell me which one (or the exact model / rating) and I'll make the full quotation with PDF.${qtyAsked ? "" : " Add the quantity too, e.g. \"10 pcs\"."}`,
    };
  }

  if (onRequest(top)) {
    return {
      products: [top],
      reply: `🧾 Quotation request – ${top.name}${qtyAsked ? ` · ${pcs(qtyAsked)}` : ""}\n\nThis item has a dealer price that depends on the exact part number and quantity, so it isn't listed. Fill in the short form below and tap "Send price request": you get a request number at once, and we email the price and delivery time, usually within one working day.`,
      quote: { items: [], request: { productId: top.id, name: top.name, qty } },
    };
  }

  const t = computeQuote([{ p: top, qty }]);
  const l = t.lines[0];
  const tiers = validTiers(top.tiers, top.price);
  const next = nextTier(top.price, top.tiers, qty);
  const lines = [
    `🧾 Quick quotation – ${quoteDate()}`,
    "",
    `**${top.name}**`,
    `[View product](/products/${top.slug})`,
    "",
    `Quantity: ${pcs(qty)}${qtyAsked ? "" : " (tell me your quantity, e.g. \"10 pcs\")"}`,
    `Unit price: ${money(l.unit)}${l.unit < top.price ? ` (bulk price for ${Math.max(...tiers.filter((x) => qty >= x.min_qty).map((x) => x.min_qty))}+, normal ${money(top.price)})` : ""} + GST`,
    ...totalsBlock(t),
    "",
    top.stock <= 0
      ? "✕ Out of stock right now – use \"Notify me\" on the product page, or email us for the lead time."
      : top.stock < qty
        ? `⚠ Only ${top.stock} in stock – for the rest, email us for the lead time.`
        : top.lead ? `🌏 Imported to order – dispatched in ${top.lead} working days` : "✓ In stock",
  ];
  if (next) lines.push(`💡 Buy ${next.min_qty}+ to pay ${money(next.price)} each.`);
  lines.push(...FOOTER(" Want a different quantity? Just type it, e.g. \"make it 20\"."));
  return { products: [top], reply: lines.join("\n"), quote: chatQuote(t) };
}

// Several products in one message: one combined quotation. Parts that don't match clearly are listed
// with their options so the customer can name the exact one.
export function multiQuote(parts: { qty: number; text: string; products: QuoteProduct[] }[]): QuoteAnswer | null {
  const priced: { p: QuoteProduct; qty: number }[] = [];
  const onReq: { p: QuoteProduct; qty: number }[] = [];
  const unclear: { text: string; qty: number; options: QuoteProduct[] }[] = [];
  for (const part of parts) {
    if (!part.products.length) { unclear.push({ text: part.text, qty: part.qty, options: [] }); continue; }
    if (!clearMatch(part.products)) { unclear.push({ text: part.text, qty: part.qty, options: part.products.slice(0, 3) }); continue; }
    const p = part.products[0];
    const dup = priced.find((x) => x.p.slug === p.slug);
    if (onRequest(p)) onReq.push({ p, qty: part.qty });
    else if (dup) dup.qty += part.qty;
    else priced.push({ p, qty: part.qty });
  }
  if (!priced.length && !onReq.length) return null;

  const out = [`🧾 Quick quotation – ${quoteDate()}`, ""];
  let quote: ChatQuote | undefined;
  if (priced.length) {
    const t = computeQuote(priced);
    t.lines.forEach((l, i) => {
      out.push(`${i + 1}. **${l.p.name}** · [view](/products/${l.p.slug})`);
      out.push(`   ${pcs(l.qty)} × ${money(l.unit)} = ${money(l.amount)} · ${stockNote(l.p, l.qty)}`);
    });
    out.push("", ...totalsBlock(t));
    quote = chatQuote(t);
  }
  if (onReq.length) {
    out.push("", "Price on request – send the form below and we email the price, usually within one working day:");
    onReq.forEach(({ p, qty }) => out.push(`• [${p.name}](/products/${p.slug}) – ${pcs(qty)}`));
    const request = onReq.length === 1
      ? { productId: onReq[0].p.id, name: onReq[0].p.name, qty: onReq[0].qty }
      : { name: onReq.map(({ p, qty }) => `${p.name} (${pcs(qty)})`).join("; ").slice(0, 200), qty: onReq.reduce((n, x) => n + x.qty, 0) };
    quote = { ...(quote ?? { items: [] }), request };
  }
  if (unclear.length) {
    out.push("", "Not added yet – please tell me the exact model:");
    for (const u of unclear) {
      out.push(u.options.length
        ? `• "${u.text}" (${pcs(u.qty)}): ${u.options.map((o) => `[${o.name}](/products/${o.slug})`).join(" or ")}?`
        : `• "${u.text}" (${pcs(u.qty)}): no match in our shop – email ${STORE.email} and we'll source it.`);
    }
  }
  if (priced.length) out.push(...FOOTER());
  return { products: [...priced, ...onReq].map((x) => x.p), reply: out.join("\n"), quote };
}

// A quote question with no product we can match: answer at once instead of waiting for the AI model.
// No product named ("I need a quotation") → ask for product and quantity. A product we don't list → price-request form.
export function noMatchQuote(text: string): QuoteAnswer | null {
  if (!asksPrice(text)) return null;
  const subject = quoteSubject(text);
  if (!subject) {
    return {
      products: [],
      reply: [
        "🧾 Sure – which product, and how many?",
        "",
        "Type the product and quantity, for example:",
        "• Quote 10 pcs SMPS 24V 5A",
        "• 5 nos SMC solenoid valve",
        "• 10 SMPS 24V 5A and 5 relay 24V",
        "",
        "You get the price, GST and total straight away, with a PDF quotation. For a long list, use [Request a formal quotation](/bulk-quote).",
      ].join("\n"),
    };
  }
  const qty = quoteQuantity(text) ?? 1;
  // Keep part numbers whole ("xyz-9981"): only a quantity written with its unit ("5 pcs", "qty 5") is taken out.
  const name = text.replace(QTY_PATTERNS[0], " ").replace(QTY_PATTERNS[1], " ").replace(new RegExp(QUOTE_WORDS.source, "gi"), " ")
    .replace(/\b(for|of|send|give|me|please|pls|plz|the|a|an|ka|ki|ke|need|want|i|batao|chahiye|sir)\b/gi, " ").replace(/[?!]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || subject;
  return {
    products: [],
    reply: `🧾 I couldn't find "${name}" in our shop list. We can usually source it: send the short form below and you get a request number at once. We email the price and delivery time, usually within one working day.`,
    quote: { items: [], request: { name, qty } },
  };
}
