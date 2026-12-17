import { createClient } from "@supabase/supabase-js";

// The customer's 👍 / 👎 under a chat reply. The turn key comes from the chat answer (X-Chat-Turn header).
// Admin → AI assistant shows the replies customers found unhelpful first, so the owner can correct them.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const turn = typeof body?.turn === "string" ? body.turn : "";
  const helpful = body?.helpful;
  if (!UUID.test(turn) || typeof helpful !== "boolean") return new Response("Bad request", { status: 400 });
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  await Promise.resolve(db.rpc("rate_chat_answer", { p_key: turn, p_helpful: helpful })).catch(() => {});
  return new Response(null, { status: 204 });
}
