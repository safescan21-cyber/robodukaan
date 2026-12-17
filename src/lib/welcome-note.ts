import "server-only";
import { existsSync } from "node:fs";
import { cpus } from "node:os";

// A short, personal "welcome to the PCB family" note for a new customer, written by the small AI model
// that already runs on this server for the website chat (Ollama, see deploy/ensure-chat.sh).
// It never holds up sign-up: the welcome email is sent in the background, and whenever the AI is
// switched off, busy, slow or writes something odd, the plain note below is used instead.

const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODEL = process.env.CHAT_MODEL || "qwen2.5:1.5b";
const TIMEOUT_MS = Math.max(5_000, Number(process.env.WELCOME_AI_TIMEOUT_MS) || 45_000);
// Same settings as the chat (src/app/api/chat/route.ts): different ones would make Ollama reload the model.
const AI_THREADS = Math.max(1, Number(process.env.CHAT_THREADS) || (cpus().length <= 2 ? 1 : cpus().length - 1));

// One note at a time, so a burst of sign-ups can't keep the processor busy.
let writing = false;

export function firstName(name: string | null | undefined) {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  // Letters only (any script), so a name can't carry instructions or odd characters into the AI or the email.
  const clean = first.replace(/[^\p{L}\p{M}'-]/gu, "").slice(0, 30);
  return clean.length >= 2 ? clean : "";
}

export function plainWelcomeNote(name: string) {
  return `${name ? `Hi ${name}, welcome` : "Welcome"} to the PCB family! We’re glad you joined PCBDukaan. Whether you need a replacement board for a machine on your shop floor or want a faulty PCB brought back to life, our team is here to help.`;
}

// The AI's note goes into the email only if it is plain, short text: no links, addresses, numbers or prices
// (a small model can invent offers or contact details), and it must mention the PCB family.
export function checkNote(text: string): string | null {
  const t = text
    .replace(/[*_#`>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^["“]|["”]$/g, "")
    .trim();
  if (t.length < 60 || t.length > 600) return null;
  if (/https?:|www\.|\.com|\.in\b|@|<|\{|\d|₹|\brs\.?\b|\binr\b|%|discount|coupon|offer|free\b/i.test(t)) return null;
  if (!/pcb family/i.test(t)) return null;
  return t;
}

export async function welcomeNote(rawName: string | null | undefined): Promise<{ text: string; byAi: boolean }> {
  const name = firstName(rawName);
  const plain = { text: plainWelcomeNote(name), byAi: false };
  if (process.env.WELCOME_AI === "off" || existsSync("/etc/robodukaan/chat-disabled") || writing) return plain;

  writing = true;
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        keep_alive: -1,
        options: { temperature: 0.6, num_predict: 120, num_ctx: 3072, num_thread: AI_THREADS },
        messages: [
          {
            role: "system",
            content:
              "You write the opening of a welcome email from PCBDukaan, an Indian online shop that sells industrial control boards, SMPS, drive boards, PLC modules and power components, and repairs faulty industrial PCBs. " +
              "Write 2 or 3 warm, friendly sentences in plain English that welcome the customer to the PCB family. Mention that they can buy industrial boards and parts, and send faulty boards for repair. " +
              "Do not mention prices, numbers, discounts, codes, offers, links, email addresses or phone numbers. No greeting line, no sign-off, no lists, no headings.",
          },
          { role: "user", content: name ? `The new customer's first name is ${name}. Address them by name.` : "The customer did not give a name." },
        ],
      }),
      signal: abort.signal,
    });
    if (!res.ok) return plain;
    const data = (await res.json()) as { message?: { content?: string } };
    const text = checkNote(data.message?.content ?? "");
    return text ? { text, byAi: true } : plain;
  } catch {
    return plain;
  } finally {
    clearTimeout(timer);
    writing = false;
  }
}
