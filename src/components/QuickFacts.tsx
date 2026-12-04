import { REPAIR_TERMS } from "@/lib/constants";
import { getRepairExtras } from "@/lib/data";
import { DRIVE_BRANDS } from "@/lib/fault-codes";

// Big quick-facts tiles. Only real promises: warranty from REPAIR_TERMS, repair time / pickup only when
// entered in Admin → Repair promises.
export async function QuickFacts({ variant = "light", className = "" }: { variant?: "light" | "dark"; className?: string }) {
  const x = await getRepairExtras();
  const codes = DRIVE_BRANDS.reduce((n, b) => n + b.codes.length, 0);
  const facts: [string, string][] = [
    ["Diagnosis", x.evaluation === "charged" && x.evaluationCharge ? x.evaluationCharge : "Free photo check"],
    ...(REPAIR_TERMS.warrantyMonths ? [["Repair warranty", `${REPAIR_TERMS.warrantyMonths} months`] as [string, string]] : []),
    ...(x.turnaround ? [["Repair time", x.turnaround] as [string, string]] : [["Error codes explained", `${codes}+`] as [string, string]]),
    [x.pickup ? "Pickup" : "Payment", x.pickup ? x.pickup : "Cash on delivery · GST invoice"],
  ];
  const dark = variant === "dark";
  return (
    <dl className={`grid grid-cols-2 gap-3 lg:grid-cols-4 ${className}`}>
      {facts.map(([k, v]) => (
        <div key={k} className={`rounded-xl p-4 ${dark ? "bg-white/10 ring-1 ring-white/15" : "bg-white shadow-sm ring-1 ring-slate-200"}`}>
          <dt className={`text-[11px] font-semibold uppercase tracking-[0.15em] ${dark ? "text-accent-400" : "text-accent-700"}`}>{k}</dt>
          <dd className={`mt-1 text-base font-extrabold leading-snug sm:text-lg ${dark ? "text-white" : "text-slate-900"}`}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
