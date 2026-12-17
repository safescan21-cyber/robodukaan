import { REPAIR_TERMS, STORE } from "./constants";
import { FREE_SHIPPING_FROM, GST_RATE, SHIPPING_FEE } from "./format";
import { REPAIR_SERVICES } from "./seo-content";

// What the chat assistant knows about the shop – built from the site's own settings and pages, so it never
// invents policies. Admin → AI assistant adds more answers (table ai_knowledge); those come first.
export type Fact = { topic: string; keywords: string[]; text: string; custom?: boolean; id?: number };

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export function builtInFacts(opts: { onlinePayment: boolean; repair?: import("./repair-extras").RepairExtras }): Fact[] {
  const r = opts.repair;
  const repairExtra = r ? [
    r.turnaround && `Usual repair time: ${r.turnaround}.`,
    r.urgent,
    r.evaluation === "free" && "Evaluation of the board is free.",
    r.evaluation === "charged" && r.evaluationCharge && `Evaluation charge: ${r.evaluationCharge}.`,
    r.noFixNoFee && "No fix, no repair charge.",
    r.pickup,
  ].filter(Boolean).join(" ") : "";
  const repairPrices = REPAIR_SERVICES.filter((s) => s.prices?.length)
    .map((s) => `${s.name}: ${s.prices!.map((p) => `${p.item} ${inr(p.from)}${p.to ? `–${inr(p.to)}` : "+"}`).join("; ")}`)
    .join(". ");
  return [
    { topic: "Shipping & delivery", keywords: ["ship", "shipping", "delivery", "deliver", "courier", "dispatch", "days", "when", "arrive", "pin", "pincode", "free", "charge", "kab", "milega", "bhejo", "डिलीवरी", "कितने दिन", "शिपिंग", "ڈیلیوری", "livraison", "expédition", "배송", "配送", "发货", "送料"],
      text: `Free shipping on orders of ${inr(FREE_SHIPPING_FROM)} or more; ${inr(SHIPPING_FEE)} below that. In-stock items marked "Ready to dispatch" ship within 24 hours on working days. Delivery usually takes 2–7 working days depending on the PIN code (check it on the product page). A courier tracking link is sent once the order ships; track it on /track.` },
    { topic: "Order status & tracking", keywords: ["track", "tracking", "status", "where", "order", "awb", "shipped", "update", "kaha", "ऑर्डर", "ट्रैक", "آرڈر", "commande", "주문", "注文", "订单"],
      text: `Customers get email and WhatsApp updates when the order is confirmed (with the GST invoice PDF), packed, dispatched (courier and tracking number) and delivered. They can also check any order on /track with the order number and mobile number, or in My account → My orders.` },
    { topic: "Payment", keywords: ["pay", "payment", "cod", "cash", "upi", "card", "online", "netbanking", "gpay", "phonepe", "paytm", "emi", "भुगतान", "कैश", "ادائیگی", "paiement", "결제", "支払", "付款"],
      text: `Cash on delivery is available across India.${opts.onlinePayment ? " Online payment (UPI, cards, net banking, wallets) is offered at checkout through Razorpay." : " Online payment is not available yet."} Prices on the site exclude GST; ${GST_RATE}% GST is added at checkout.` },
    { topic: "GST invoice", keywords: ["gst", "gstin", "invoice", "bill", "tax", "input", "credit", "company", "business", "itc", "जीएसटी", "बिल", "इनवॉइस", "انوائس", "facture", "인보이스", "請求書", "发票"],
      text: `Every order gets a GST tax invoice. Business buyers enter their company name and GSTIN at checkout to claim input tax credit. The invoice PDF is emailed when the order is confirmed and can be downloaded any time from My account → My orders → Invoice.` },
    { topic: "Returns & replacement", keywords: ["return", "refund", "replace", "replacement", "damaged", "defective", "broken", "wrong", "faulty", "exchange", "warranty claim", "वापसी", "रिटर्न", "बदल", "واپسی", "retour", "remboursement", "반품", "返品", "退货"],
      text: `If a product arrives damaged or defective, contact us within 7 days of delivery for a replacement. Keep the original packaging and share photos or a short video of the issue. Parts damaged by wrong wiring, soldering or over-voltage can't be replaced. Details: /shipping-returns.` },
    { topic: "Cancellation", keywords: ["cancel", "cancellation", "change order", "modify"],
      text: `An order can be cancelled from My account → My orders until it is packed. After that, contact us at ${STORE.email}.` },
    { topic: "Warranty", keywords: ["warranty", "guarantee", "garanti", "months", "वारंटी", "گارنٹی", "garantie", "보증", "保証", "保修"],
      text: `Product warranty is shown on each product page (in months). Parts are tested before dispatch. PCB repairs come with a ${REPAIR_TERMS.warrantyMonths}-month repair warranty.` },
    { topic: "PCB repair service", keywords: ["repair", "repairing", "fix", "faulty", "burnt", "dead", "not working", "kharab", "theek", "mrammat", "मरम्मत", "रिपेयर", "خراب", "réparation", "수리", "修理", "维修"],
      text: `We repair industrial PCBs at component level: VFD/AC drives, SMPS, PLC, HMI, servo drives, inverter/UPS cards, machine control boards and weighing indicators. How it works: upload photos on /pcb-repair → free quote in 1–2 working days → no work without your approval → load-tested${REPAIR_TERMS.testVideo ? " with a test video before we ship it back" : ""} → ${REPAIR_TERMS.warrantyMonths}-month warranty.${repairExtra ? " " + repairExtra : ""} Brand pages like /pcb-repair/vfd-drive-repair/yaskawa. Track a repair on /track (Repair tab).` },
    { topic: "Repair prices", keywords: ["repair price", "repair cost", "repair charges", "repairing cost", "repair rate", "repair kitna", "repair charge"],
      text: `Typical repair prices (+ GST; the exact price comes in the free quote after the photo check): ${repairPrices}.` },
    { topic: "Bulk orders", keywords: ["bulk", "quantity", "wholesale", "dealer", "reseller", "moq", "discount", "quote", "rfq", "bom", "pieces", "pcs"],
      text: `Many products have bulk prices shown on the product page (e.g. 10+ pieces cheaper). For a parts list, use /quick-order (paste or upload part numbers and quantities). For large quantities or items not listed, request a quote on /bulk-quote.` },
    { topic: "Fault codes & guides", keywords: ["fault", "error", "code", "alarm", "trip", "oc", "ov", "uv", "guide", "how to", "troubleshoot"],
      text: `Error-code explanations for VFD/inverter and servo drives (Delta, Yaskawa, Mitsubishi, Siemens, ABB, Schneider, Danfoss, INVT, Fuji, Hitachi, Allen-Bradley PowerFlex, Vacon, Toshiba, LS, Lenze; Delta ASDA, Yaskawa Sigma, Mitsubishi MELSERVO and Panasonic MINAS servos, PLC LED faults, and HMI / PLC communication errors – C-more P-codes, Modbus exceptions, Allen-Bradley DF1/DH485 STS, GE SNPX, Mitsubishi Q, Omron Host Link/FINS, Siemens S7-200 PPI) are on /fault-codes, each code on its own page. Step-by-step repair guides are on /repair-guides. For a board that still fails, use the repair service on /pcb-repair.` },
    { topic: "IoT sensors & semiconductors", keywords: ["iot", "internet of things", "wireless sensor", "lora", "lorawan", "esp32", "esp8266", "gsm module", "gateway", "data logger", "industry 4.0", "semiconductor", "semiconductors", "igbt", "mosfet", "thyristor", "scr", "triac", "diode", "rectifier", "gate driver", "optocoupler", "regulator"],
      text: `IoT sensors and modules (wireless temperature/humidity, vibration, energy sensors, ESP32, LoRa, GSM/4G modules, IoT gateways and data loggers) are on /category/iot-sensors. Semiconductors (IGBT modules, MOSFETs, diodes, bridge rectifiers, thyristors, gate driver ICs, optocouplers, regulators) are on /category/semiconductors. For a part not listed, use /quick-order or /bulk-quote.` },
    { topic: "Electrical & wiring faults", keywords: ["mcb", "rccb", "elcb", "rcd", "tripping", "trip", "earthing", "earth", "neutral", "single phasing", "phase", "motor hot", "overheating", "megger", "insulation", "contactor", "wiring", "loose connection", "burnt terminal", "24v", "pnp", "npn", "proximity", "4-20", "4–20 ma", "harmonics", "low voltage", "fluctuation", "welded"],
      text: `Electrical and wiring fault guides (MCB/RCCB tripping, loose connections, earthing, neutral failure, low voltage, harmonics, single phasing, phase reversal, motor overheating, megger test, VFD motor cables, servo vibration, 24 V panel drops, PNP/NPN sensors, 4–20 mA signals, contactor chattering and welded contacts) are on /electrical-faults. PLC error codes and LED faults (Siemens, Mitsubishi FX, Allen-Bradley MicroLogix, Omron, Delta) are on /fault-codes. Always switch off and lock out before working; mains work needs a qualified electrician.` },
    { topic: "CNC machine comparison", keywords: ["cnc", "vmc", "hmc", "machining centre", "machining center", "lathe", "turning centre", "turning center", "vtl", "jyoti", "bfw", "compare machine", "spindle", "bt40", "bt-40"],
      text: `Compare CNC machines (VMC, HMC, 5-axis, drill-tap, turning centres and VTLs) side by side on /cnc-machines – travels, spindle speed and power, taper, tools, rapid traverse and accuracy from the manufacturers' published specs (Jyoti CNC and BFW so far, more being added). We also repair CNC control, servo and SMPS boards: /pcb-repair/machine-control-board-repair.` },
    { topic: "Learn PCB design", keywords: ["pcb design", "design", "layout", "kicad", "easyeda", "altium", "gerber", "schematic", "trace width", "creepage", "footprint", "study material", "notes", "tutorial"],
      text: `Free PCB design study material (12 lessons: basics, design steps, schematic and footprints, placement, trace width, creepage for mains, grounding/EMI, SMPS layout, thermal design, Gerber files, design software, common mistakes) is on /pcb-design. Hands-on training: /pcb-repair-course.` },
    { topic: "Account & login", keywords: ["login", "log in", "account", "password", "otp", "code", "sign up", "register", "forgot"],
      text: `Log in on /login with a 6-digit code sent to your email, or with a password. Forgot your password? Use /forgot-password. Customers must log in to place an order.` },
    { topic: "Contact", keywords: ["contact", "call", "phone", "email", "whatsapp", "talk", "human", "person", "support", "address"],
      text: `Email ${STORE.email}${STORE.whatsapp ? ` or WhatsApp +${STORE.whatsapp}` : ""}${STORE.phone ? ` · Phone ${STORE.phone}` : ""}. Contact page: /contact.` },
    { topic: "PCB repair course", keywords: ["course", "training", "learn", "learning", "sikhna", "sikhana", "sikhni", "institute", "class", "classes", "teach", "batch", "admission", "coaching", "कोर्स", "सीखना", "ट्रेनिंग"],
      text: `We offer a PCB repair course: component testing, soldering and SMD rework, fault finding, SMPS, VFD/inverter, PLC and HMI board repair with practice on real boards. Fee, dates and details: /pcb-repair-course (send the enquiry form and we call you back).` },
    { topic: "Technician partners & jobs", keywords: ["partner", "technician", "franchise", "job", "career", "vacancy", "work with"],
      text: `Repair technicians can join as partners on /repair-partners. Open jobs are on /careers.` },
  ];
}

// Letters of every language are kept (Hindi, Urdu, Chinese, Japanese, Korean …), punctuation removed.
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}\s+-]/gu, " ");
const nonLatin = (s: string) => /[^\x00-\x7f]/.test(s);

// The facts that match the customer's message best (custom answers first when they match equally).
export function pickFacts(message: string, facts: Fact[], max = 3): Fact[] {
  return scoreFacts(message, facts, max).map((x) => x.f);
}

export function scoreFacts(message: string, facts: Fact[], max = 3): { f: Fact; score: number }[] {
  const text = ` ${norm(message)} `;
  const words = new Set(text.split(/\s+/).filter((w) => w.length >= 3));
  return facts
    .map((f) => {
      let score = 0;
      for (const k of f.keywords) {
        const kw = norm(k).trim();
        if (!kw) continue;
        // Phrases and non-Latin words (Chinese/Japanese have no spaces) match anywhere in the message.
        const hit = kw.includes(" ") || nonLatin(kw)
          ? text.includes(kw)
          : words.has(kw) || (kw.length >= 4 && [...words].some((w) => w.startsWith(kw)));
        if (hit) score += kw.includes(" ") ? 3 : 2;
      }
      return { f, score: score + (f.custom && score > 0 ? 1 : 0) };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, max);
}

// Admin answers → facts (keywords: the admin's own, plus the important words of the question).
export function customFacts(rows: { id?: number; question: string; answer: string; keywords: string | null }[]): Fact[] {
  const STOP = new Set("the and for you your are can how what when where which with does have this that from about kya hai ka ki ke product products need get want please there any our will just one".split(" "));
  return rows.map((r) => ({
    topic: r.question,
    text: r.answer,
    custom: true,
    id: r.id,
    keywords: [
      ...(r.keywords ?? "").split(/[,;]+/).map((k) => k.trim()).filter(Boolean),
      ...norm(r.question).split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w)),
    ],
  }));
}
