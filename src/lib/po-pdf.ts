import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { Company } from "./company";
import { formatINR2 } from "./format";
import type { VendorOrderView } from "./types";

// Purchase order PDF (A4) for a vendor who dispatches an order directly to our customer ("drop-ship").
// Same look as the quotation PDF (lib/quote-pdf.ts). Company details and PO terms come from
// Admin → Company details; the vendor's GSTIN/address from Admin → Vendors. No prices: rates are as agreed.
const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
const LOGO = path.join(process.cwd(), "public", "logo-512.png");
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com").replace(/\/$/, "").replace(/^https?:\/\//, "");
const NAVY = "#14306f", ORANGE = "#f97316", INK = "#0f172a", MUTED = "#64748b", LINE = "#cbd5e1";

import { poNumber } from "./po-number";
export { poNumber };

export async function purchaseOrderPdf(c: Company, v: VendorOrderView): Promise<Buffer> {
  const number = poNumber(v.order_number);
  const doc = new PDFDocument({ size: "A4", margin: 40, bufferPages: true, info: { Title: `Purchase order ${number}`, Author: c.companyName } });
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
  const fmt = (d: string | Date) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const cancelled = v.order_status === "cancelled";

  // ── Brand band ──
  doc.rect(0, 0, 595.28, 8).fill(NAVY);
  doc.rect(0, 8, 595.28, 3).fill(ORANGE);

  // ── Header: logo + company (buyer) | PURCHASE ORDER + meta ──
  let x = L;
  if (existsSync(LOGO)) { doc.image(LOGO, L, 30, { width: 46, height: 46 }); x = L + 56; }
  doc.font(B).fontSize(15).fillColor(NAVY).text(c.companyName, x, 30, { width: 270 });
  doc.font(R).fontSize(8.5).fillColor("#334155");
  if (c.address) doc.text(c.address, { width: 270 });
  if (c.state && !c.address.toLowerCase().includes(c.state.toLowerCase())) doc.text(`State: ${c.state}`, { width: 270 });
  doc.text([c.email, c.phone, SITE].filter(Boolean).join(" · "), { width: 270 });
  if (c.gstin) doc.font(B).text(`GSTIN: ${c.gstin}`, { width: 270 }).font(R);
  if (c.pan) doc.text(`PAN: ${c.pan}`, { width: 270 });
  const headBottom = doc.y;

  doc.font(B).fontSize(19).fillColor(ORANGE).text("PURCHASE ORDER", L + 280, 30, { width: 235, align: "right" });
  let my = doc.y + 4;
  const meta: [string, string][] = [
    ["PO number", number],
    ["PO date", fmt(v.assigned_at)],
    ["Our order ref.", v.order_number],
    ["Type", "Direct dispatch to customer"],
  ];
  for (const [k, val] of meta) {
    doc.font(R).fontSize(8.5).fillColor(MUTED).text(k, L + 280, my, { width: 95, align: "right" });
    doc.font(B).fontSize(8.5).fillColor(INK).text(val, L + 380, my, { width: 135, align: "right" });
    my = Math.max(doc.y, my + 12);
  }
  let y = Math.max(headBottom, my) + 12;
  doc.moveTo(L, y).lineTo(Rt, y).lineWidth(1.2).strokeColor(NAVY).stroke();
  y += 10;

  // ── Three boxes: supplier | bill to | ship to ──
  const vd = v.vendor_details;
  const s = v.ship_to;
  const boxes: [string, string[]][] = [
    ["Supplier (vendor)", [
      vd?.company_name ?? v.vendor,
      vd?.contact_name ? `Attn: ${vd.contact_name}` : "",
      vd?.address ?? "",
      [vd?.city, vd?.state].filter(Boolean).join(", "),
      vd?.gstin ? `GSTIN: ${vd.gstin}` : "",
      [vd?.phone, vd?.email].filter(Boolean).join(" · "),
    ]],
    ["Bill to (invoice in this name)", [
      c.companyName,
      c.address.replace(/\n/g, ", "),
      c.gstin ? `GSTIN: ${c.gstin}` : "GSTIN: to be shared",
      c.email,
    ]],
    ["Ship to (our customer)", [
      s.name + (s.company ? ` (${s.company})` : ""),
      s.address,
      `${s.city}, ${s.state} – ${s.pincode}`,
      `Phone: ${s.phone}`,
    ]],
  ];
  const bw = (W - 16) / 3;
  let bh = 0;
  doc.fontSize(8);
  for (const [, lines] of boxes) {
    const text = lines.filter(Boolean).join("\n");
    bh = Math.max(bh, doc.font(R).heightOfString(text, { width: bw - 16 }) + 26);
  }
  boxes.forEach(([title, lines], i) => {
    const bx = L + i * (bw + 8);
    doc.roundedRect(bx, y, bw, bh, 4).lineWidth(0.6).strokeColor(LINE).stroke();
    doc.font(B).fontSize(7.5).fillColor(NAVY).text(title.toUpperCase(), bx + 8, y + 7, { width: bw - 16 });
    doc.font(R).fontSize(8).fillColor(INK).text(lines.filter(Boolean).join("\n"), bx + 8, y + 19, { width: bw - 16 });
  });
  y += bh + 12;

  if (cancelled) {
    doc.roundedRect(L, y, W, 22, 4).fill("#fee2e2");
    doc.font(B).fontSize(9.5).fillColor("#991b1b").text("THIS ORDER HAS BEEN CANCELLED – DO NOT DISPATCH", L, y + 6, { width: W, align: "center" });
    y += 30;
  }
  doc.font(R).fontSize(9).fillColor("#334155").text("Please supply and dispatch the following goods directly to the delivery address above:", L, y, { width: W });
  y = doc.y + 6;

  // ── Items ──
  const cols = [{ w: 26, a: "left" }, { w: 279, a: "left" }, { w: 80, a: "left" }, { w: 60, a: "left" }, { w: 70, a: "right" }] as const;
  const row = (cells: string[], o: { head?: boolean; sub?: string } = {}) => {
    doc.font(o.head ? B : R).fontSize(8.5);
    const heights = cells.map((cell, i) => doc.heightOfString(cell, { width: cols[i].w - 8 }) + (i === 1 && o.sub ? 11 : 0));
    const h = Math.max(...heights) + 9;
    if (y + h > 760) { doc.addPage(); y = 40; }
    if (o.head) doc.rect(L, y, W, h).fill(NAVY);
    let cx = L;
    cells.forEach((cell, i) => {
      doc.fillColor(o.head ? "#ffffff" : INK).font(o.head ? B : i === 4 ? B : R).fontSize(o.head ? 8.5 : i === 4 ? 10 : 8.5).text(cell, cx + 4, y + 4.5, { width: cols[i].w - 8, align: cols[i].a });
      if (i === 1 && o.sub) doc.font(R).fontSize(7).fillColor(MUTED).text(o.sub, cx + 4, doc.y, { width: cols[i].w - 8 });
      cx += cols[i].w;
    });
    doc.rect(L, y, W, h).lineWidth(0.5).strokeColor(LINE).stroke();
    y += h;
  };
  row(["#", "Description", "Our SKU", "HSN", "Quantity"], { head: true });
  v.items.forEach((it, i) => row([String(i + 1), it.name, it.sku, it.hsn || "—", `${it.quantity} pcs`]));
  const totalQty = v.items.reduce((n, it) => n + it.quantity, 0);
  doc.font(B).fontSize(8.5).fillColor(INK).text(`Total quantity: ${totalQty} pcs · Rates: as agreed with ${c.companyName}`, L, y + 6, { width: W, align: "right" });
  y = doc.y + 8;

  // ── Instructions ──
  const notes: [string, string][] = [];
  if (v.cod_amount) notes.push(["Cash on delivery", `Book as COD and collect ${money(v.cod_amount)} from the customer, to be settled with ${c.companyName}.`]);
  else notes.push(["Payment", "Prepaid order – do not collect any money from the customer."]);
  if (v.admin_note) notes.push(["Instructions", v.admin_note]);
  if (v.notes) notes.push(["Customer note", v.notes]);
  notes.push(["Dispatch update", `Mark the order dispatched with courier and AWB number on your order link, or email ${c.email} quoting ${number}.`]);
  for (const [k, val] of notes) {
    if (y > 740) { doc.addPage(); y = 40; }
    doc.font(B).fontSize(8.5).fillColor(INK).text(`${k}: `, L, y, { continued: true, width: W }).font(R).fillColor("#334155").text(val, { width: W });
    y = doc.y + 3;
  }

  // ── Terms + signature ──
  y += 8;
  const terms = c.poTerms.split("\n").map((t) => t.trim()).filter(Boolean);
  if (y + 40 + terms.length * 20 > 790) { doc.addPage(); y = 40; }
  doc.font(B).fontSize(8.5).fillColor(INK).text("Terms & conditions", L, y);
  doc.font(R).fontSize(7.6).fillColor("#475569");
  terms.forEach((t, i) => doc.text(`${i + 1}. ${t}`, L, doc.y + 1.5, { width: 330 }));
  const termsBottom = doc.y;
  doc.font(B).fontSize(9).fillColor(INK).text(`For ${c.companyName}`, L + 345, y, { width: 170, align: "center" });
  doc.moveTo(L + 365, y + 48).lineTo(L + 495, y + 48).lineWidth(0.5).strokeColor("#94a3b8").stroke();
  doc.font(R).fontSize(7.5).fillColor("#475569").text("Authorised signatory", L + 345, y + 52, { width: 170, align: "center" });
  doc.font(R).fontSize(7.5).fillColor(MUTED).text(
    v.accepted_at ? `Accepted by supplier on ${fmt(v.accepted_at)}` : "Supplier: please accept this order on your order link.",
    L + 345, y + 66, { width: 170, align: "center" });
  y = Math.max(termsBottom, y + 80);

  // ── Footer ──
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    doc.font(R).fontSize(7).fillColor("#94a3b8").text(`Computer-generated purchase order ${number} · ${c.companyName} · ${SITE} · page ${i - range.start + 1} of ${range.count}`, L, 815, { width: W, align: "center", lineBreak: false });
  }
  doc.end();
  return done;
}
