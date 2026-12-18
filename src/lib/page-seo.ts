// Search titles and descriptions for key pages, from the PCBDukaan SEO guide (sections 5–7).
// Titles already end with the brand, so they are used as "absolute" titles (no extra " | PCBDukaan").
// English only: other languages keep their own translated titles.
import type { Metadata } from "next";

export type PageSeo = { title: string; description: string; h1?: string };

export const PAGE_SEO: Record<string, PageSeo> = {
  // Core pages
  "/pcb-repair": {
    title: "Industrial PCB Repair India | VFD, SMPS, PLC & Servo",
    description: "Component-level PCB repair in India for VFD, SMPS, PLC, HMI & weighing boards. Free photo quote, test video & 6-month warranty.",
  },
  "/pcb-repair/vfd-drive-repair": {
    title: "VFD Repair India | AC Drive & IGBT Board Repair",
    description: "Component-level VFD & AC drive PCB repair from ₹2,000. Overcurrent, bus & IGBT faults fixed with load testing, test video & 6-month warranty.",
  },
  "/category/smps-power-supplies": {
    title: "Industrial SMPS & DC-DC Converters | Buy or Repair – PCBDukaan",
    description: "Shop industrial SMPS power supplies and DC-DC converters or send faulty units for component-level repair. GST billing, COD & pan-India shipping.",
  },
  "/fault-codes": {
    title: "VFD, Servo & PLC Error Codes Guide & Troubleshooting",
    description: "Look up VFD, servo drive, and PLC fault codes, root causes, and fix steps. Get free photo repair quotes or replacement spares from PCBDukaan.",
  },
  "/about": {
    title: "About PCBDukaan | Industrial Electronics & PCB Repair India",
    description: "Learn how PCBDukaan supports Indian plants and workshops with PCB repairs, automation spares, GST invoices, and pan-India courier service.",
  },

  // Product pages
  "/products/igbt-gate-driver-board-3ph": {
    title: "3-Phase IGBT Gate Driver Board (Up to 7.5 kW) – PCBDukaan",
    description: "Buy 3-phase IGBT gate driver board up to 7.5 kW for VFD & inverter repairs. GST invoice, COD & pan-India dispatch from PCBDukaan.",
    h1: "3-Phase IGBT Gate Driver Board (Up to 7.5 kW)",
  },
  "/products/smps-24v-5a-din": {
    title: "24V 5A 120W DIN-Rail SMPS Power Supply – PCBDukaan",
    description: "Industrial 24V 5A 120W DIN-Rail SMPS for PLC, HMI & sensor panels. Fast dispatch, GST billing & COD across India.",
    h1: "24V 5A 120W DIN-Rail SMPS Power Supply for Control Panels",
  },
  "/products/smc-cq2-compact-air-cylinder-4-100-mm": {
    title: "SMC CQ2 Compact Air Cylinder (ø4–100 mm) – PCBDukaan",
    description: "Source SMC CQ2 compact pneumatic cylinders (ø4–100 mm) for factory automation. Request dealer pricing, GST invoice & pan-India delivery.",
    h1: "SMC CQ2 Compact Air Cylinder (ø4–100 mm)",
  },

  // Location pages
  "/locations/bihar": {
    title: "Industrial PCB Repair in Bihar | Hajipur & Bihta – PCBDukaan",
    description: "Component-level VFD, SMPS, PLC & HMI PCB repair serving Bihar, Hajipur & Bihta. Free photo quote, test video & 6-month warranty.",
  },
  "/locations/gujarat/sanand-gidc": {
    title: "PCB Repair & Automation Spares in Sanand GIDC – PCBDukaan",
    description: "Fast PCB repair & industrial spares for Sanand GIDC plants. VFD, servo, PLC & SMPS fixes with courier pickup & 6-month warranty.",
  },
  "/locations/haryana/imt-manesar": {
    title: "VFD, PLC & PCB Repair in IMT Manesar – PCBDukaan",
    description: "Component-level PCB repair for IMT Manesar factories & OEMs. Free photo check, urgent 24–48 hr option & 6-month warranty.",
  },
};

// The guide's title, description and H1 for a page, or undefined. `englishOnly` pages (content in English in every
// language, canonical on the English address) use it in every language; translated pages only in English.
export function pageSeo(path: string, locale: string, englishOnly = false): PageSeo | undefined {
  return englishOnly || locale === "en" ? PAGE_SEO[path] : undefined;
}

// Next.js metadata fields for a page that has guide values: { title: { absolute }, description }.
export function pageSeoMeta(path: string, locale: string, englishOnly = false): Pick<Metadata, "title" | "description"> {
  const p = pageSeo(path, locale, englishOnly);
  return p ? { title: { absolute: p.title }, description: p.description } : {};
}
