import { createClient } from "@supabase/supabase-js";
import { emailConfigured, isPlainEmail, sendRepairReceivedEmails } from "@/lib/email";
import { checkEmailCode, emailCodeReady, normalEmail } from "@/lib/email-code";
import { clientIp } from "@/lib/client-ip";
import type { RepairRequest } from "@/lib/types";

// PCB repair requests from visitors who are not logged in (update 032).
// The photos are already uploaded to pcb-repairs/guest/…; the database function request_repair_guest()
// checks every field and the photos and limits requests per mobile number. This adds a per-visitor limit
// and sends the "request received" emails.
// Visitors must also prove they own the email address: the form emails them a 6-digit code first
// (api/email-code), and the code is checked again here before anything is saved.
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  if (recent.length >= 5) return false;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Bad request" }, { status: 400 });
  const b = body as Record<string, unknown>;

  // Obviously wrong details are refused first, so they don't use up a real person's limit.
  const mobile = String(b.phone ?? "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  if (!/^[6-9]\d{9}$/.test(mobile)) return Response.json({ error: "Please enter a valid 10-digit mobile number" }, { status: 400 });
  const photos = Array.isArray(b.photos) ? b.photos.filter((p): p is string => typeof p === "string").slice(0, 8) : [];
  if (photos.length === 0) return Response.json({ error: "Please add at least one photo of the board" }, { status: 400 });
  const email = typeof b.email === "string" ? normalEmail(b.email).slice(0, 200) : "";
  if (!isPlainEmail(email)) return Response.json({ error: "Please enter your email address – we send a code to it" }, { status: 400 });
  // Skipped only if this server can't send email at all, so repair requests still reach the shop.
  if (emailConfigured() && emailCodeReady()) {
    const check = checkEmailCode(email, b.email_token, b.email_code);
    if (!check.ok) return Response.json({ error: check.error }, { status: 400 });
  }
  if (!allowed(clientIp(request.headers))) {
    return Response.json({ error: "Too many requests – please email us instead." }, { status: 429 });
  }

  const input = {
    name: str(b.name, 100),
    phone: mobile,
    email,
    board_type: str(b.board_type, 100),
    device: str(b.device, 200),
    problem: str(b.problem, 3000),
    quantity: String(Number(b.quantity) || 1),
    photos,
    urgent: b.urgent === true ? "true" : "false",
    wants_exchange: b.wants_exchange === true ? "true" : "false",
  };

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await supabase.rpc("request_repair_guest", { p: input });
  if (error || !data) {
    const known = error && /Please|Too many|Up to|valid/.test(error.message);
    return Response.json({ error: known ? error!.message : "Could not send your request. Please try again." }, { status: 400 });
  }

  const repair = data as RepairRequest;
  if (emailConfigured()) await sendRepairReceivedEmails(repair).catch(() => false);
  return Response.json({ ok: true, request_number: repair.request_number });
}
