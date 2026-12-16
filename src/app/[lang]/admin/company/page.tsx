"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { adminButton, adminField, revalidateCatalog } from "@/lib/admin";
import { INDIAN_STATES } from "@/lib/constants";
import { cleanCompany, companyProblems, DEFAULT_COMPANY, stateCode, type Company } from "@/lib/company";

// Admin → Company details: printed on quotations (chat "Download PDF quotation"), tax invoices and invoice emails.
export default function CompanyAdmin() {
  const [c, setC] = useState<Company | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await getSupabase().from("site_content").select("value").eq("key", "company").maybeSingle();
    if (error) setMsg({ ok: false, text: error.message });
    setC(cleanCompany(data?.value ?? {}));
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const raw = { companyName: get("companyName"), address: get("address"), state: get("state"), gstin: get("gstin").toUpperCase(), pan: get("pan").toUpperCase(), phone: get("phone"), email: get("email"), quoteValidDays: get("quoteValidDays"), quoteTerms: get("quoteTerms"), poTerms: get("poTerms") };
    const problems = companyProblems(raw);
    if (problems.length) return setMsg({ ok: false, text: problems.join(" · ") });
    const value = cleanCompany(raw);
    const { error } = await getSupabase().from("site_content").upsert({ key: "company", value, updated_at: new Date().toISOString() });
    if (error) return setMsg({ ok: false, text: error.message });
    revalidateCatalog();
    setMsg({ ok: true, text: "Saved – new quotations and invoices use these details within a minute." });
    load();
  }

  if (!c) return <div className="h-64 animate-pulse rounded-md bg-slate-100" />;
  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-bold">Company details</h1>
      <div className="rounded-md bg-sky-50 p-4 text-sm text-sky-900 ring-1 ring-sky-200">
        <p>Printed on <b>PDF quotations</b> from the website chat, on <b>tax invoices</b> and in invoice emails. Leave GSTIN and PAN empty until you have them – they are simply left off.</p>
        <p className="mt-1">The <b>state</b> decides the tax lines on invoices: same state as the customer → CGST + SGST, other state → IGST. Until it is set, invoices show one “GST” line.</p>
      </div>
      {msg && <p role="status" className={`rounded-md p-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
      <form key={JSON.stringify(c)} onSubmit={save} className="space-y-4 rounded-md bg-white p-4 ring-1 ring-slate-200">
        <label className="block text-sm font-medium">Company name
          <input name="companyName" required defaultValue={c.companyName} maxLength={120} className={adminField} />
        </label>
        <label className="block text-sm font-medium">Address <span className="font-normal text-slate-500">(one line per row)</span>
          <textarea name="address" rows={3} defaultValue={c.address} maxLength={400} className={adminField} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">State
            <select name="state" defaultValue={c.state} className={adminField}>
              <option value="">— not set —</option>
              {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}{stateCode(s) ? ` (${stateCode(s)})` : ""}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">GSTIN <span className="font-normal text-slate-500">(add later)</span>
            <input name="gstin" defaultValue={c.gstin} maxLength={15} placeholder="05ABCDE1234F1Z5" className={`${adminField} font-mono uppercase`} />
          </label>
          <label className="block text-sm font-medium">PAN
            <input name="pan" defaultValue={c.pan} maxLength={10} placeholder="ABCDE1234F" className={`${adminField} font-mono uppercase`} />
          </label>
          <label className="block text-sm font-medium">Phone
            <input name="phone" defaultValue={c.phone} maxLength={40} placeholder="+91 …" className={adminField} />
          </label>
          <label className="block text-sm font-medium">Email
            <input name="email" type="email" required defaultValue={c.email} maxLength={120} className={adminField} />
          </label>
          <label className="block text-sm font-medium">Quotation valid for (days)
            <input name="quoteValidDays" type="number" min={1} max={90} required defaultValue={c.quoteValidDays} className={adminField} />
          </label>
        </div>
        <label className="block text-sm font-medium">Quotation terms <span className="font-normal text-slate-500">(one per line)</span>
          <textarea name="quoteTerms" rows={5} defaultValue={c.quoteTerms} maxLength={1500} className={adminField} />
        </label>
        <label className="block text-sm font-medium">Purchase order terms for vendors <span className="font-normal text-slate-500">(one per line – printed on every purchase order sent to a vendor)</span>
          <textarea name="poTerms" rows={7} defaultValue={c.poTerms} maxLength={2500} className={adminField} />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button className={adminButton}>Save</button>
          <a href="/api/quote-pdf?items=sample" target="_blank" rel="noopener" className="text-sm font-semibold text-brand-700 hover:underline">Preview a sample quotation PDF ↗</a>
          <button type="button" onClick={() => setC({ ...DEFAULT_COMPANY })} className="text-sm text-slate-500 hover:underline">Reset form to starting values</button>
        </div>
      </form>
    </div>
  );
}
