import { createClient } from "@supabase/supabase-js";
import { getCompany } from "@/lib/data";
import { clientIp } from "@/lib/client-ip";
import { poNumber, purchaseOrderPdf } from "@/lib/po-pdf";
import type { VendorOrderView } from "@/lib/types";

// The purchase order PDF for a vendor's private link (/vendor/<token> → "Download purchase order").
// Anyone without the link gets nothing; the link itself is the vendor's access, as on the order page.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 30) return false;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

export async function GET(request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  if (!UUID.test(token)) return new Response("Not found", { status: 404 });
  if (!allowed(clientIp(request.headers))) return new Response("Too many requests – please wait a few minutes.", { status: 429 });
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data } = await supabase.rpc("vendor_order", { p_token: token });
  if (!data) return new Response("This link is not valid any more.", { status: 404 });
  const view = data as VendorOrderView;
  const pdf = await purchaseOrderPdf(await getCompany(), view);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${poNumber(view.order_number)}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
