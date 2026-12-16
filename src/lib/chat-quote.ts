// Quick quotations in the website chat. When a customer asks for a price / quote / rate with a quantity
// ("quote 10 pcs 24V 5A SMPS", "S8VK 5 nos ka rate"), the chat answers instantly with exact figures worked out
// here – the same rules as the cart and checkout (bulk price breaks, 18% GST on goods + delivery, free delivery
// from ₹499) – instead of letting the small AI model do arithmetic. Prices come only from the live catalogue.
import { STORE } from "./constants";
import { formatINR2, gstFor, GST_RATE, onRequest, shippingFor, FREE_SHIPPING_FROM } from "./format";
import { nextTier, unitPrice, validTiers } from "./pricing";

export type QuoteProduct = { name: string; slug: string; price: number; stock: number; tiers?: unknown; score?: number };

const QUOTE_WORDS = /\b(quote|quotation|qtn|quot|rate|rates|price|prices|pricing|cost|costing|estimate|total|how\s+much|kitna|kitne|kitni|daam|dam|bhav|keemat|kimat)\b/i;
const UNIT = "(?:pcs?|pieces?|nos?\\.?|numbers?|units?|qty|quantity|sets?|ea|each|pc\\.?)";
const QTY_PATTERNS = [
  new RegExp(`(\\d{1,5})\\s*${UNIT}(?![a-z])`, "i"),             // 10 pcs, 5nos, 2 units
  /\b(?:qty|quantity|qnty|qty\.)\s*[:=\-]?\s*(\d{1,5})\b/i,          // qty 10, quantity: 25
  /\b(\d{1,5})\s*[x×]\s+(?=[a-z])/i,                               // 10 x SMPS
  /\b[x×]\s*(\d{1,5})\b(?!\s*(?:mm|v|a|w|kw|hp|rpm|bar|mpa))/i,    // SMPS x 10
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

// A quote request = a price/quote word, or a quantity written with a unit (pcs, nos, qty …).
// Questions about services (repair price, delivery charge, GST invoice …) go to the normal chat answer.
const NOT_A_PRODUCT = /\b(repair|repairing|service|servicing|shipping|delivery|courier|warranty|return|refund|course|training|class|invoice|emi|installation)\b/i;
export function wantsQuote(text: string) {
  if (NOT_A_PRODUCT.test(text)) return false;
  return QUOTE_WORDS.test(text) || quoteQuantity(text) !== null;
}

const money = (v: number) => formatINR2(Math.round(v * 100) / 100);
const today = () => new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function lineFor(p: QuoteProduct, qty: number) {
  const unit = unitPrice(p.price, p.tiers, qty);
  const goods = Math.round(unit * qty * 100) / 100;
  const delivery = shippingFor(goods);
  const gst = gstFor(goods + delivery);
  return { unit, goods, delivery, gst, total: Math.round((goods + delivery + gst) * 100) / 100 };
}

// Returns the instant reply text, or null when the chat should answer normally (no quote asked, nothing found).
export function quickQuote(text: string, products: QuoteProduct[]): { reply: string; products: QuoteProduct[] } | null {
  if (!products.length || !wantsQuote(text)) return null;
  const qtyAsked = quoteQuantity(text);
  const qty = qtyAsked ?? 1;
  const top = products[0];
  // Quote one product only when the match is clear: the only result, or 2+ search words matched and it beats the next.
  const clear = products.length === 1 || ((top.score ?? 0) >= 2 && (top.score ?? 0) > (products[1].score ?? 0));

  // Several equally good matches: show each with its price for this quantity and ask which one.
  if (!clear) {
    const options = products.slice(0, 4);
    const rows = options.map((p) => {
      if (onRequest(p)) return `• ${p.name} – price on request · [view](/products/${p.slug})`;
      const l = lineFor(p, qty);
      return `• **${p.name}** · [view](/products/${p.slug})\n  ${money(l.unit)} each · ${qty} ${qty === 1 ? "piece" : "pcs"} = ${money(l.total)} incl. GST${l.delivery ? " & delivery" : ""}${p.stock <= 0 ? " · out of stock" : p.stock < qty ? ` · only ${p.stock} in stock` : ""}`;
    });
    return {
      products: options,
      reply: `🧾 Quick prices for ${qty} ${qty === 1 ? "piece" : "pcs"} – a few products match:\n\n${rows.join("\n\n")}\n\nTell me which one (or the exact model / rating) and I'll make the full quotation.${qtyAsked ? "" : " Add the quantity too, e.g. \"10 pcs\"."}`,
    };
  }

  if (onRequest(top)) {
    return {
      products: [top],
      reply: `${top.name} is sold on request – its price depends on the exact part number and quantity.\n\nOpen [${top.name}](/products/${top.slug}) and use "Request price" with the quantity${qtyAsked ? ` (${qtyAsked} pcs)` : ""} and part number. We email the price and delivery time, usually within one working day. You can also email ${STORE.email}.`,
    };
  }

  const l = lineFor(top, qty);
  const tiers = validTiers(top.tiers, top.price);
  const next = nextTier(top.price, top.tiers, qty);
  const lines = [
    `🧾 Quick quotation – ${today()}`,
    "",
    `**${top.name}**`,
    `[View product & add to cart](/products/${top.slug})`,
    "",
    `Quantity: ${qty} ${qty === 1 ? "piece" : "pcs"}${qtyAsked ? "" : " (tell me your quantity for an exact total)"}`,
    `Unit price: ${money(l.unit)}${l.unit < top.price ? ` (bulk price for ${Math.max(...tiers.filter((t) => qty >= t.min_qty).map((t) => t.min_qty))}+, normal ${money(top.price)})` : ""} + GST`,
    `Goods: ${money(l.goods)}`,
    `Delivery: ${l.delivery ? `${money(l.delivery)} (free from ${money(FREE_SHIPPING_FROM)})` : "Free"}`,
    `GST ${GST_RATE}%: ${money(l.gst)}`,
    `**Total payable: ${money(l.total)}**`,
    "",
    top.stock <= 0
      ? "✕ Out of stock right now – use \"Notify me\" on the product page, or email us for the lead time."
      : top.stock < qty
        ? `⚠ Only ${top.stock} in stock – for the rest, email us for the lead time.`
        : "✓ In stock",
  ];
  if (next) lines.push(`💡 Buy ${next.min_qty}+ to pay ${money(next.price)} each.`);
  lines.push(
    "",
    `To order: open the product, set quantity ${qty} and add to cart – GST invoice included. Prices as on today, confirmed at checkout.`,
    `Need a formal quotation for your company or a bigger quantity? [Request a formal quotation](/bulk-quote) or email ${STORE.email}`,
  );
  return { products: [top], reply: lines.join("\n") };
}
