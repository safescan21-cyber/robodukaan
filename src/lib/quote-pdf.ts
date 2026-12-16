import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { Company } from "./company";
import { formatINR2, GST_RATE, rupeesInWords } from "./format";
import type { QuoteTotals } from "./chat-quote";

// Quotation PDF (A4) for the website chat's "Download PDF quotation": the same numbers as the chat and the cart.
// Company details come from Admin → Company details. DejaVu Sans (assets/fonts) has the ₹ sign.
const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
const LOGO = path.join(process.cwd(), "public", "logo-512.png");
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com").replace(/\/$/, "");
const NAVY = "#14306f", ORANGE = "#f97316", INK = "#0f172a", MUTED = "#64748b", LINE = "#cbd5e1";

export function quoteNumber(d = new Date()) {
  const ist = new Date(d.getTime() + 5.5 * 3600_000);
  const ymd = ist.toISOString().slice(2, 10).replace(/-/g, "");
  return `PDQ-${ymd}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

export async function quotationPdf(opts: {
  company: Company; totals: QuoteTotals; onRequest: { name: string; slug: string; qty: number; sku?: string | null }[];
  number: string; preparedFor?: string; sample?: boolean;
}): Promise<Buffer> {
  const { company: c, totals: t, number } = opts;
  const doc = new PDFDocument({ size: "A4", margin: 40, bufferPages: true, info: { Title: `Quotation ${number}`, Author: c.companyName } });
  const regular = path.join(FONT_DIR, "DejaVuSans.ttf");
  const bold = path.join(FONT_DIR, "DejaVuSans-Bold.ttf");
  const hasFonts = existsSync(regular) && existsSync(bold);
  const R = hasFonts ? "R" : "Helvetica";
  const B = hasFonts ? "B" : "Helvetica-Bold";
  if (hasFonts) { doc.registerFont("R", regular); doc.registerFont("B", bold); }
  const money = (n: number) => (hasFonts ? formatINR2(n) : formatINR2(n).replace("₹", "Rs. "));

  const chunks: Buffer[] = [];
  doc.on("data", (ch: Buffer) => chunks.push(ch));
  const done = new Promise<Buffer>((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));

  const L = 40, W = 515, Rt = L + W;
  const now = new Date();
  const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const valid = new Date(now.getTime() + c.quoteValidDays * 86400_000);

  // ── Brand band ──
  doc.rect(0, 0, 595.28, 8).fill(NAVY);
  doc.rect(0, 8, 595.28, 3).fill(ORANGE);

  // ── Header: logo + company | QUOTATION + meta ──
  let x = L;
  if (existsSync(LOGO)) { doc.image(LOGO, L, 30, { width: 46, height: 46 }); x = L + 56; }
  doc.font(B).fontSize(15).fillColor(NAVY).text(c.companyName, x, 30, { width: 270 });
  doc.font(R).fontSize(8.5).fillColor("#334155");
  if (c.address) doc.text(c.address, { width: 270 });
  if (c.state && !c.address.toLowerCase().includes(c.state.toLowerCase())) doc.text(`State: ${c.state}`, { width: 270 });
  doc.text([c.email, c.phone, "pcbdukaan.com"].filter(Boolean).join(" · "), { width: 270 });
  if (c.gstin) doc.font(B).text(`GSTIN: ${c.gstin}`, { width: 270 }).font(R);
  if (c.pan) doc.text(`PAN: ${c.pan}`, { width: 270 });
  const headBottom = doc.y;

  doc.font(B).fontSize(20).fillColor(ORANGE).text(opts.sample ? "SAMPLE QUOTATION" : "QUOTATION", L + 300, 30, { width: 215, align: "right" });
  let my = doc.y + 4;
  const meta: [string, string][] = [["Quotation no.", number], ["Date", fmt(now)], ["Valid until", fmt(valid)]];
  if (opts.preparedFor) meta.push(["Prepared for", opts.preparedFor]);
  for (const [k, v] of meta) {
    doc.font(R).fontSize(8.5).fillColor(MUTED).text(k, L + 300, my, { width: 95, align: "right" });
    doc.font(B).fontSize(8.5).fillColor(INK).text(v, L + 400, my, { width: 115, align: "right" });
    my = Math.max(doc.y, my + 12);
  }
  let y = Math.max(headBottom, my) + 12;
  doc.moveTo(L, y).lineTo(Rt, y).lineWidth(1.2).strokeColor(NAVY).stroke();
  y += 10;
  doc.font(R).fontSize(9).fillColor("#334155").text("Thank you for your enquiry. We are pleased to quote as follows:", L, y, { width: W });
  y = doc.y + 8;

  // ── Items ──
  const cols = [{ w: 22, a: "left" }, { w: 230, a: "left" }, { w: 58, a: "left" }, { w: 35, a: "right" }, { w: 80, a: "right" }, { w: 90, a: "right" }] as const;
  const row = (cells: string[], o: { bold?: boolean; head?: boolean; sub?: string } = {}) => {
    doc.font(o.bold || o.head ? B : R).fontSize(8.5);
    const heights = cells.map((cell, i) => doc.heightOfString(cell, { width: cols[i].w - 8 }) + (i === 1 && o.sub ? 11 : 0));
    const h = Math.max(...heights) + 9;
    if (y + h > 760) { doc.addPage(); y = 40; }
    if (o.head) doc.rect(L, y, W, h).fill(NAVY);
    let cx = L;
    cells.forEach((cell, i) => {
      doc.fillColor(o.head ? "#ffffff" : INK).font(o.bold || o.head ? B : R).fontSize(8.5).text(cell, cx + 4, y + 4.5, { width: cols[i].w - 8, align: cols[i].a });
      if (i === 1 && o.sub) doc.font(R).fontSize(7).fillColor(MUTED).text(o.sub, cx + 4, doc.y, { width: cols[i].w - 8 });
      cx += cols[i].w;
    });
    doc.rect(L, y, W, h).lineWidth(0.5).strokeColor(LINE).stroke();
    y += h;
  };
  row(["#", "Description", "HSN", "Qty", "Rate", "Amount"], { head: true });
  t.lines.forEach((l, i) => {
    const sub = [l.p.sku ? `SKU: ${l.p.sku}` : "", l.unit < l.p.price ? `bulk price (normal ${money(l.p.price)})` : "",
      l.p.stock <= 0 ? "out of stock – lead time on request" : l.p.stock < l.qty ? `${l.p.stock} in stock, rest on request` : "in stock",
      `${SITE.replace(/^https?:\/\//, "")}/products/${l.p.slug}`].filter(Boolean).join(" · ");
    row([String(i + 1), l.p.name, l.p.hsn || "—", String(l.qty), money(l.unit), money(l.amount)], { sub });
  });
  opts.onRequest.forEach((p, i) => row([String(t.lines.length + i + 1), p.name, "—", String(p.qty), "On request", "—"], { sub: p.sku ? `SKU: ${p.sku} · price by email` : "price by email" }));

  // ── Totals ──
  y += 8;
  const lines: [string, string, boolean?][] = [
    ["Goods value", money(t.goods)],
    ["Delivery", t.delivery ? money(t.delivery) : "Free"],
    ["Taxable value", money(t.goods + t.delivery), true],
    [`GST @ ${GST_RATE}%`, money(t.gst)],
    ["Total payable", money(t.total), true],
  ];
  if (y + lines.length * 18 + 140 > 800) { doc.addPage(); y = 40; }
  for (const [label, value, strong] of lines) {
    const last = label === "Total payable";
    if (last) doc.rect(L + 275, y, 240, 20).fill(NAVY);
    doc.font(strong ? B : R).fontSize(last ? 10.5 : 9).fillColor(last ? "#ffffff" : INK)
      .text(label, L + 280, y + (last ? 5 : 4), { width: 130 }).text(value, L + 400, y + (last ? 5 : 4), { width: 110, align: "right" });
    if (!last) doc.rect(L + 275, y, 240, 18).lineWidth(0.5).strokeColor(LINE).stroke();
    y += last ? 20 : 18;
  }
  y += 8;
  doc.font(R).fontSize(8.5).fillColor(MUTED).text("Amount in words: ", L, y, { continued: true }).font(B).fillColor(INK).text(rupeesInWords(t.total), { width: W });

  // ── How to order + terms ──
  y = doc.y + 14;
  doc.roundedRect(L, y, W, 34, 4).fill("#fff7ed");
  doc.font(B).fontSize(9).fillColor("#9a3412").text("How to order", L + 10, y + 6);
  doc.font(R).fontSize(8).fillColor("#7c2d12").text(`Order online at ${SITE.replace(/^https?:\/\//, "")} (add the items to your cart – GST invoice included), or reply to ${c.email} quoting ${number}.`, L + 10, doc.y + 1, { width: W - 20 });
  y += 46;
  const terms = c.quoteTerms.split("\n").map((s) => s.trim()).filter(Boolean);
  if (terms.length) {
    doc.font(B).fontSize(8.5).fillColor(INK).text("Terms & conditions", L, y);
    doc.font(R).fontSize(7.8).fillColor("#475569");
    terms.forEach((term, i) => doc.text(`${i + 1}. ${term}`, L, doc.y + 1, { width: 330 }));
    doc.text(`${terms.length + 1}. This quotation is valid until ${fmt(valid)}.`, L, doc.y + 1, { width: 330 });
  }
  doc.font(B).fontSize(9).fillColor(INK).text(`For ${c.companyName}`, L + 345, y, { width: 170, align: "center" });
  doc.moveTo(L + 365, y + 48).lineTo(L + 495, y + 48).lineWidth(0.5).strokeColor("#94a3b8").stroke();
  doc.font(R).fontSize(7.5).fillColor("#475569").text("Authorised signatory", L + 345, y + 52, { width: 170, align: "center" });

  // ── Footer ──
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0; // the footer sits below the normal margin – don't start a new page for it
    doc.font(R).fontSize(7).fillColor("#94a3b8").text(`Computer-generated quotation ${number} · ${c.companyName} · ${SITE.replace(/^https?:\/\//, "")}`, L, 815, { width: W, align: "center", lineBreak: false });
  }
  if (opts.sample) {
    doc.save().rotate(-25, { origin: [300, 420] }).font(B).fontSize(80).fillColor("#ef4444").fillOpacity(0.12).text("SAMPLE", 120, 380).restore();
  }
  doc.end();
  return done;
}
