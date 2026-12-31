import { emailConfigured, isPlainEmail, sendEmailCode } from "@/lib/email";
import { CODE_MINUTES, checkEmailCode, emailCodeReady, newEmailCode, normalEmail, underLimit } from "@/lib/email-code";
import { clientIp } from "@/lib/client-ip";

// Email code check for the PCB repair form.
// { action: "send", email }                 → emails a 6-digit code, returns { token }
// { action: "verify", email, token, code }  → { ok: true } when the code is right
// The repair route checks the code again before it saves the request, so skipping this page doesn't help.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Bad request" }, { status: 400 });
  const b = body as Record<string, unknown>;
  const email = typeof b.email === "string" ? normalEmail(b.email).slice(0, 254) : "";
  if (!isPlainEmail(email)) return Response.json({ error: "Please enter a valid email address" }, { status: 400 });
  const ip = clientIp(request.headers);

  if (b.action === "verify") {
    if (!underLimit(`verify:${ip}`, 30, 60 * 60 * 1000)) {
      return Response.json({ error: "Too many tries. Please wait a while, or WhatsApp us." }, { status: 429 });
    }
    const check = checkEmailCode(email, b.token, b.code);
    return check.ok ? Response.json({ ok: true }) : Response.json({ error: check.error }, { status: 400 });
  }

  if (b.action !== "send") return Response.json({ error: "Bad request" }, { status: 400 });
  if (!emailConfigured() || !emailCodeReady()) {
    return Response.json({ error: "We can’t send email codes right now. Please WhatsApp or call us." }, { status: 503 });
  }
  // At most 3 codes per address in 15 minutes and 8 per visitor in an hour, so the form can't be used to flood someone's inbox.
  if (!underLimit(`send-ip:${ip}`, 8, 60 * 60 * 1000) || !underLimit(`send-email:${email}`, 3, 15 * 60 * 1000)) {
    return Response.json({ error: "Too many codes asked for. Please wait 15 minutes, or WhatsApp us." }, { status: 429 });
  }
  const made = newEmailCode(email);
  if (!made) return Response.json({ error: "We can’t send email codes right now. Please WhatsApp or call us." }, { status: 503 });
  const sent = await sendEmailCode(email, made.code, CODE_MINUTES);
  if (!sent) return Response.json({ error: "We couldn’t send the code to this address. Please check it, or WhatsApp us." }, { status: 502 });
  return Response.json({ ok: true, token: made.token });
}
