import "server-only";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

// 6-digit email codes that prove a visitor owns the email address they typed (PCB repair form).
//
// Nothing is stored in the database: the code is emailed, and the browser gets a signed token that
// holds the email, an expiry time and a random id. To check a code, the server signs it again with the
// same secret and compares. Wrong tries are counted per token id in this server's memory.

export const CODE_MINUTES = 10;
const MAX_TRIES = 5;

function secret() {
  // EMAIL_CODE_SECRET if set; otherwise derived from the SMTP password, which only this server knows.
  const base = process.env.EMAIL_CODE_SECRET || process.env.SMTP_PASS || "";
  return base ? createHmac("sha256", "pcbdukaan-email-code").update(base).digest() : null;
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const unb64 = (s: string) => Buffer.from(s, "base64url").toString();
const sign = (key: Buffer, payload: string, code: string) => createHmac("sha256", key).update(`${payload}|${code}`).digest("base64url");

export function normalEmail(email: string) {
  return email.trim().toLowerCase();
}

export function emailCodeReady() {
  return secret() !== null;
}

// A new code for this email, and the token the browser sends back with it.
export function newEmailCode(email: string): { code: string; token: string } | null {
  const key = secret();
  if (!key) return null;
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const payload = b64(JSON.stringify({ e: normalEmail(email), x: Date.now() + CODE_MINUTES * 60_000, n: randomBytes(9).toString("base64url") }));
  return { code, token: `${payload}.${sign(key, payload, code)}` };
}

const tries = new Map<string, number>();

export type CodeCheck = { ok: true } | { ok: false; error: string };

export function checkEmailCode(email: string, token: unknown, code: unknown): CodeCheck {
  const key = secret();
  if (!key) return { ok: false, error: "Email check is not available right now. Please WhatsApp or call us." };
  if (typeof token !== "string" || typeof code !== "string") return { ok: false, error: "Please enter the 6-digit code we emailed you." };
  const [payload, mac] = token.split(".");
  let data: { e?: string; x?: number; n?: string } = {};
  try { data = JSON.parse(unb64(payload || "")); } catch { /* checked below */ }
  if (!mac || !data.n || typeof data.x !== "number" || data.e !== normalEmail(email)) {
    return { ok: false, error: "Please ask for a new code for this email address." };
  }
  if (Date.now() > data.x) return { ok: false, error: "This code has expired. Please ask for a new one." };
  const used = tries.get(data.n) ?? 0;
  if (used >= MAX_TRIES) return { ok: false, error: "Too many wrong codes. Please ask for a new one." };
  const want = Buffer.from(sign(key, payload, code.replace(/\D/g, "")));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) {
    tries.set(data.n, used + 1);
    if (tries.size > 20000) tries.clear();
    const left = MAX_TRIES - used - 1;
    return { ok: false, error: left > 0 ? `That code is not right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many wrong codes. Please ask for a new one." };
  }
  return { ok: true };
}

// Simple in-memory limits (this site runs as one server process).
const buckets = new Map<string, number[]>();
export function underLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 20000) buckets.clear();
  return true;
}
