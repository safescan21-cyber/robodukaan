// Company details printed on quotations, tax invoices and invoice emails.
// Edited in Admin → Company details (saved in site_content, key "company"); these are the starting values.
import { INDIAN_STATES, SELLER, STORE } from "./constants";

export type Company = {
  companyName: string;
  address: string;      // full address, one line per row
  state: string;        // must match a name in INDIAN_STATES; decides CGST+SGST vs IGST on invoices (empty → one GST line)
  gstin: string;        // 15 characters, empty until registered
  pan: string;
  phone: string;
  email: string;
  quoteValidDays: number;
  quoteTerms: string;   // one term per line, printed on quotations
  poTerms: string;      // one term per line, printed on purchase orders sent to vendors
};

export const DEFAULT_COMPANY: Company = {
  companyName: SELLER.companyName || "PCBDukaan Pvt Ltd",
  address: SELLER.address || "", // set in Admin → Company details; shown on Contact, footer, Terms, invoices
  state: SELLER.state,
  gstin: SELLER.gstin,
  pan: SELLER.pan,
  phone: STORE.phone,
  email: STORE.email,
  quoteValidDays: 7,
  quoteTerms: [
    "Prices are in Indian Rupees. GST is charged as shown.",
    "Delivery: free on orders from ₹499, otherwise ₹49. Usually dispatched within 1–2 working days for in-stock items.",
    "Payment: online at checkout or cash on delivery where available. Company orders: advance payment against proforma invoice.",
    "Prices and stock are confirmed at the time of order.",
  ].join("\n"),
  poTerms: [
    "Supply genuine, new and tested goods exactly as described in this purchase order. Any change of make, model or quantity needs our written approval before dispatch.",
    "Dispatch within 2 working days of accepting this order, directly to the delivery address shown, and share the courier name and AWB/tracking number through the order link.",
    "Deliver in our name: do not put your invoice, price list, catalogue or company branding inside the parcel. Pack securely to prevent transit damage.",
    "Raise your GST tax invoice on the billing company shown above (not on the end customer), quoting this purchase order number, and email it to us.",
    "Goods found damaged, defective or not as ordered will be returned at the supplier's cost.",
    "Rates and payment terms as agreed with PCBDukaan. Cash on delivery, where shown, is collected for PCBDukaan and must be settled against our account.",
    "Keep the customer's details confidential and do not contact the customer directly.",
  ].join("\n"),
};

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r/g, "").trim().slice(0, max) : "");

// Accepts what Admin → Company details saves; anything invalid falls back to the starting value.
export function cleanCompany(raw: unknown): Company {
  const v = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const has = (k: keyof Company) => k in v;
  const gstin = str(v.gstin, 15).toUpperCase();
  const pan = str(v.pan, 10).toUpperCase();
  const state = str(v.state, 60);
  const days = Math.round(Number(v.quoteValidDays));
  const email = str(v.email, 120);
  return {
    companyName: str(v.companyName, 120) || DEFAULT_COMPANY.companyName,
    address: has("address") ? str(v.address, 400) : DEFAULT_COMPANY.address,
    state: INDIAN_STATES.includes(state) ? state : has("state") ? "" : DEFAULT_COMPANY.state,
    gstin: GSTIN_RE.test(gstin) ? gstin : has("gstin") ? "" : DEFAULT_COMPANY.gstin,
    pan: PAN_RE.test(pan) ? pan : has("pan") ? "" : DEFAULT_COMPANY.pan,
    phone: has("phone") ? str(v.phone, 40) : DEFAULT_COMPANY.phone,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : DEFAULT_COMPANY.email,
    quoteValidDays: days >= 1 && days <= 90 ? days : DEFAULT_COMPANY.quoteValidDays,
    quoteTerms: has("quoteTerms") ? str(v.quoteTerms, 1500) : DEFAULT_COMPANY.quoteTerms,
    poTerms: has("poTerms") && str(v.poTerms, 2500) ? str(v.poTerms, 2500) : DEFAULT_COMPANY.poTerms,
  };
}

export function companyProblems(raw: Record<string, string>): string[] {
  const out: string[] = [];
  if (raw.gstin && !GSTIN_RE.test(raw.gstin.toUpperCase())) out.push("GSTIN must be 15 characters, e.g. 05ABCDE1234F1Z5");
  if (raw.pan && !PAN_RE.test(raw.pan.toUpperCase())) out.push("PAN must look like ABCDE1234F");
  if (raw.state && !INDIAN_STATES.includes(raw.state)) out.push("Pick the state from the list");
  if (raw.gstin && raw.state && raw.gstin.slice(0, 2) !== stateCode(raw.state)) out.push(`GSTIN starts with ${raw.gstin.slice(0, 2)}, but ${raw.state} is ${stateCode(raw.state) || "a different code"} – please check`);
  return out;
}

// GST state codes (first two digits of a GSTIN).
const STATE_CODES: Record<string, string> = {
  "Jammu and Kashmir": "01", "Himachal Pradesh": "02", Punjab: "03", Chandigarh: "04", Uttarakhand: "05", Haryana: "06", Delhi: "07",
  Rajasthan: "08", "Uttar Pradesh": "09", Bihar: "10", Sikkim: "11", "Arunachal Pradesh": "12", Nagaland: "13", Manipur: "14",
  Mizoram: "15", Tripura: "16", Meghalaya: "17", Assam: "18", "West Bengal": "19", Jharkhand: "20", Odisha: "21", Chhattisgarh: "22",
  "Madhya Pradesh": "23", Gujarat: "24", "Dadra and Nagar Haveli and Daman and Diu": "26", Maharashtra: "27", Karnataka: "29", Goa: "30",
  Lakshadweep: "31", Kerala: "32", "Tamil Nadu": "33", Puducherry: "34", "Andaman and Nicobar Islands": "35", Telangana: "36",
  "Andhra Pradesh": "37", Ladakh: "38",
};
export const stateCode = (state: string) => STATE_CODES[state] ?? "";
