import { after } from "next/server";
import { userFromRequest } from "@/lib/server-auth";
import { emailConfigured, sendWelcomeEmail } from "@/lib/email";

// Sends the "welcome to the PCB family" email once, after the customer's email is confirmed.
// The email (with its AI-written note) is sent after this answer has gone back, so sign-up never waits for it.
export async function POST(request: Request) {
  const auth = await userFromRequest(request);
  if (!auth) return Response.json({ error: "Not signed in" }, { status: 401 });
  // Until a mailbox is connected, skip without marking anything as sent.
  if (!emailConfigured()) return Response.json({ ok: true, sent: false, reason: "email not configured" });
  if (!auth.user.email || !auth.user.email_confirmed_at) return Response.json({ ok: true, sent: false });

  // Marks the welcome email as sent for this customer, so it goes out only once.
  const { data: claimed } = await auth.supabase.rpc("claim_welcome_email");
  if (!claimed) return Response.json({ ok: true, sent: false });

  const { data: profile } = await auth.supabase.from("profiles").select("full_name").eq("id", auth.user.id).maybeSingle();
  const email = auth.user.email;
  after(async () => {
    try {
      await sendWelcomeEmail(email, profile?.full_name ?? null);
    } catch (e) {
      console.error("[email] welcome email failed:", e instanceof Error ? e.message : e);
    }
  });
  return Response.json({ ok: true, queued: true });
}
