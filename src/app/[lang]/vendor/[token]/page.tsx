"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase-browser";
import { formatDate, formatINR2 } from "@/lib/format";
import { STORE } from "@/lib/constants";
import { useCompany } from "@/lib/company-client";
import type { VendorOrderView } from "@/lib/types";
import { poNumber } from "@/lib/po-number";

const field = "mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-600";
const BADGE: Record<VendorOrderView["status"], [string, string]> = {
  assigned: ["Awaiting your acceptance", "bg-amber-100 text-amber-800"],
  accepted: ["Accepted – to dispatch", "bg-sky-100 text-sky-800"],
  declined: ["Declined", "bg-red-100 text-red-700"],
  dispatched: ["Dispatched", "bg-emerald-100 text-emerald-800"],
};
const day = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

// A vendor's private link from the purchase-order email/WhatsApp: an official purchase order (printable,
// PDF download) with the buttons to accept it and mark it dispatched.
function VendorOrder() {
  const { token } = useParams<{ token: string }>();
  const company = useCompany();
  const [order, setOrder] = useState<VendorOrderView | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [agree, setAgree] = useState(false);

  const load = useCallback(async () => {
    if (!/^[0-9a-f-]{36}$/i.test(token)) return setOrder(null);
    const { data } = await getSupabase().rpc("vendor_order", { p_token: token });
    setOrder((data as VendorOrderView) ?? null);
  }, [token]);
  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);

  async function act(action: "accept" | "decline" | "dispatch", extra: Record<string, string> = {}) {
    setBusy(true); setError(null); setDone(null);
    try {
      const res = await fetch(`/api/vendor/${token}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Could not save – please try again.");
      setOrder(json.order);
      setDone(action === "dispatch" ? `Marked as dispatched – ${company.companyName} and the customer have been informed. Thank you!` : action === "accept" ? "Purchase order accepted. Please dispatch the goods and mark the order dispatched below." : `Order declined. ${company.companyName} has been informed.`);
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    setBusy(false);
  }

  if (order === undefined) return <div className="h-96 animate-pulse rounded-md bg-slate-100" />;
  if (order === null) return <p className="rounded-md bg-white p-6 text-center ring-1 ring-slate-200">This purchase order link is not valid any more. If the order was moved to another supplier, {company.companyName} will contact you.</p>;

  const [label, style] = BADGE[order.status];
  const cancelled = order.order_status === "cancelled";
  const s = order.ship_to;
  const vd = order.vendor_details;
  const po = poNumber(order.order_number);
  const totalQty = order.items.reduce((n, i) => n + i.quantity, 0);
  const terms = company.poTerms.split("\n").map((t) => t.trim()).filter(Boolean);
  const wa = STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(`${po} (order ${order.order_number}): ${label}${order.tracking_number ? ` – ${order.courier} ${order.tracking_number}` : ""}`)}` : null;

  return (
    <div className="space-y-4">
      {/* Action bar – not printed */}
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${style}`}>{label}</span>
        <div className="flex flex-wrap gap-2">
          <a href={`/api/vendor/${token}/po`} target="_blank" rel="noopener" className="rounded-md bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-900">⬇ Download PDF</a>
          <button type="button" onClick={() => window.print()} className="rounded-md px-3 py-1.5 text-sm font-semibold ring-1 ring-slate-300 hover:bg-white">🖨 Print</button>
        </div>
      </div>

      {/* The purchase order document */}
      <article className="overflow-hidden rounded-md bg-white shadow-sm ring-1 ring-slate-200 print:shadow-none print:ring-0">
        <div className="h-2 bg-[#14306f]" /><div className="h-1 bg-orange-500" />
        <div className="p-5 sm:p-7">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#14306f] pb-4">
            <div className="flex gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.svg" alt="" width={48} height={48} className="h-12 w-12" />
              <div className="text-xs leading-relaxed text-slate-700">
                <p className="text-lg font-extrabold text-[#14306f]">{company.companyName}</p>
                <p className="whitespace-pre-line">{company.address}</p>
                <p>{[company.email, company.phone, "pcbdukaan.com"].filter(Boolean).join(" · ")}</p>
                {company.gstin && <p className="font-semibold">GSTIN: {company.gstin}</p>}
                {company.pan && <p>PAN: {company.pan}</p>}
              </div>
            </div>
            <div className="text-end">
              <p className="text-2xl font-extrabold tracking-wide text-orange-500">PURCHASE ORDER</p>
              <dl className="mt-1 grid grid-cols-[auto_auto] justify-end gap-x-3 text-xs">
                <dt className="text-slate-500">PO number</dt><dd className="font-bold">{po}</dd>
                <dt className="text-slate-500">PO date</dt><dd className="font-bold">{day(order.assigned_at)}</dd>
                <dt className="text-slate-500">Our order ref.</dt><dd className="font-bold">{order.order_number}</dd>
                <dt className="text-slate-500">Type</dt><dd className="font-bold">Direct dispatch to customer</dd>
              </dl>
            </div>
          </header>

          {cancelled && <p className="mt-4 rounded bg-red-50 p-3 text-center text-sm font-bold text-red-700">THIS ORDER HAS BEEN CANCELLED – DO NOT DISPATCH</p>}

          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <section className="rounded border border-slate-200 p-3">
              <h2 className="text-[11px] font-bold uppercase tracking-wide text-[#14306f]">Supplier (vendor)</h2>
              <p className="mt-1 font-semibold">{vd?.company_name ?? order.vendor}</p>
              {vd?.contact_name && <p>Attn: {vd.contact_name}</p>}
              {vd?.address && <p className="whitespace-pre-line">{vd.address}</p>}
              {(vd?.city || vd?.state) && <p>{[vd?.city, vd?.state].filter(Boolean).join(", ")}</p>}
              {vd?.gstin && <p>GSTIN: {vd.gstin}</p>}
            </section>
            <section className="rounded border border-slate-200 p-3">
              <h2 className="text-[11px] font-bold uppercase tracking-wide text-[#14306f]">Bill to (invoice in this name)</h2>
              <p className="mt-1 font-semibold">{company.companyName}</p>
              <p className="whitespace-pre-line">{company.address}</p>
              <p>{company.gstin ? `GSTIN: ${company.gstin}` : "GSTIN: to be shared"}</p>
              <p>{company.email}</p>
            </section>
            <section className="rounded border border-slate-200 p-3">
              <h2 className="text-[11px] font-bold uppercase tracking-wide text-[#14306f]">Ship to (our customer)</h2>
              <p className="mt-1 font-semibold">{s.name}{s.company ? ` (${s.company})` : ""}</p>
              <p>{s.address}</p>
              <p>{s.city}, {s.state} – {s.pincode}</p>
              <p>📞 <a href={`tel:+91${s.phone}`} className="text-brand-700">{s.phone}</a></p>
            </section>
          </div>

          <p className="mt-4 text-sm text-slate-700">Please supply and dispatch the following goods directly to the delivery address above:</p>
          <table className="mt-2 w-full border-collapse text-sm">
            <thead>
              <tr className="bg-[#14306f] text-left text-xs uppercase text-white">
                <th className="px-2 py-1.5">#</th><th className="px-2 py-1.5">Description</th><th className="px-2 py-1.5">Our SKU</th><th className="px-2 py-1.5">HSN</th><th className="px-2 py-1.5 text-end">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((i, n) => (
                <tr key={i.sku + i.name} className="border-b border-slate-200">
                  <td className="px-2 py-2 align-top">{n + 1}</td>
                  <td className="px-2 py-2 align-top font-medium">{i.name}</td>
                  <td className="px-2 py-2 align-top text-xs">{i.sku}</td>
                  <td className="px-2 py-2 align-top text-xs">{i.hsn || "—"}</td>
                  <td className="px-2 py-2 text-end align-top text-base font-bold">{i.quantity} pcs</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1 text-end text-xs font-semibold text-slate-700">Total quantity: {totalQty} pcs · Rates: as agreed with {company.companyName}</p>

          <div className="mt-4 space-y-1 text-sm">
            {order.cod_amount
              ? <p className="rounded bg-orange-50 p-2"><b>Cash on delivery:</b> book as COD and collect {formatINR2(order.cod_amount)} from the customer, to be settled with {company.companyName}.</p>
              : <p><b>Payment:</b> prepaid order – do not collect any money from the customer.</p>}
            {order.admin_note && <p><b>Instructions:</b> {order.admin_note}</p>}
            {order.notes && <p><b>Customer note:</b> {order.notes}</p>}
          </div>

          <div className="mt-5 grid gap-6 sm:grid-cols-[1fr_200px]">
            <section>
              <h2 className="text-sm font-bold">Terms & conditions</h2>
              <ol className="mt-1 list-decimal space-y-0.5 ps-5 text-xs text-slate-600">{terms.map((t) => <li key={t}>{t}</li>)}</ol>
            </section>
            <section className="text-center text-xs">
              <p className="text-sm font-bold">For {company.companyName}</p>
              <div className="mx-auto mt-10 w-36 border-t border-slate-400" />
              <p className="mt-1 text-slate-600">Authorised signatory</p>
              <p className="mt-3 text-slate-500">{order.accepted_at ? `Accepted by supplier on ${day(order.accepted_at)}` : "Awaiting supplier acceptance"}</p>
            </section>
          </div>
          <p className="mt-5 border-t border-slate-100 pt-2 text-center text-[11px] text-slate-400">Computer-generated purchase order {po} · {company.companyName} · pcbdukaan.com</p>
        </div>
      </article>

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700 print:hidden" role="alert">{error}</p>}
      {done && <p className="rounded bg-emerald-50 p-3 text-sm text-emerald-800 print:hidden" role="status">{done}</p>}

      {!cancelled && (order.status === "assigned" || order.status === "declined") && (
        <section className="space-y-3 rounded-md bg-white p-5 ring-1 ring-slate-200 print:hidden">
          <h2 className="font-bold">✍️ Acceptance by supplier</h2>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
            <span>We, <b>{vd?.company_name ?? order.vendor}</b>, accept purchase order <b>{po}</b> and will supply the goods as described, under the terms above.</span>
          </label>
          <div className="flex flex-wrap gap-3">
            <button disabled={busy || !agree} onClick={() => act("accept")} className="rounded-md bg-brand-600 px-5 py-2.5 font-bold text-white hover:bg-brand-700 disabled:opacity-50">✓ Accept purchase order</button>
            {order.status === "assigned" && (
              <button disabled={busy} onClick={() => { const note = prompt("Reason (e.g. out of stock, price changed)?") ?? ""; act("decline", { note }); }} className="rounded-md px-5 py-2.5 font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50 disabled:opacity-60">Can&apos;t supply</button>
            )}
          </div>
        </section>
      )}

      {!cancelled && order.status !== "dispatched" && (
        <form onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); act("dispatch", Object.fromEntries(["courier", "tracking_number", "tracking_url", "note"].map((k) => [k, String(f.get(k) ?? "")]))); }}
          className="space-y-3 rounded-md bg-white p-5 ring-1 ring-slate-200 print:hidden">
          <h2 className="font-bold">🚚 Dispatch confirmation</h2>
          <p className="text-sm text-slate-600">After handing the parcel to the courier, enter the details below. {company.companyName} and the customer are informed automatically.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">Courier *<input name="courier" required minLength={2} maxLength={80} placeholder="e.g. DTDC, Delhivery, Blue Dart" className={field} /></label>
            <label className="text-sm font-medium">AWB / tracking number *<input name="tracking_number" required minLength={3} maxLength={80} className={field} /></label>
            <label className="text-sm font-medium sm:col-span-2">Tracking link (optional)<input name="tracking_url" type="url" maxLength={500} placeholder="https://…" className={field} /></label>
            <label className="text-sm font-medium sm:col-span-2">Remarks (optional)<input name="note" maxLength={1000} placeholder="e.g. 2 boxes, your invoice no." className={field} /></label>
          </div>
          <button disabled={busy} className="w-full rounded-md bg-emerald-600 px-5 py-2.5 font-bold text-white hover:bg-emerald-700 disabled:opacity-60">{busy ? "Saving…" : "Confirm dispatch"}</button>
        </form>
      )}

      {order.status === "dispatched" && (
        <div className="rounded-md bg-emerald-50 p-5 text-sm ring-1 ring-emerald-200">
          <p className="font-bold text-emerald-900">Dispatched {order.dispatched_at ? formatDate(order.dispatched_at) : ""}</p>
          <p className="mt-1">Courier: <b>{order.courier}</b> · AWB / tracking: <b>{order.tracking_number}</b>{order.tracking_url && <> · <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline">track</a></>}</p>
          <p className="mt-2 text-emerald-900">Please email your GST invoice for {po} to {company.email}.</p>
        </div>
      )}
      <p className="text-sm text-slate-600 print:hidden">
        Questions about this order? Email <a href={`mailto:${company.email}?subject=${encodeURIComponent(po)}`} className="font-semibold text-brand-700">{company.email}</a>
        {wa && <> or <a href={wa} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 hover:underline">WhatsApp us</a></>}.
      </p>
    </div>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-md bg-slate-100" />}><VendorOrder /></Suspense>
    </div>
  );
}
