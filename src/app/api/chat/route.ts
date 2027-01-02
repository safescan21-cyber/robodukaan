import { mergeExtras } from "@/lib/repair-extras";
import { cpus } from "node:os";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { STORE } from "@/lib/constants";
import { clientIp } from "@/lib/client-ip";
import { formatINR, importLead, onRequest, productImage } from "@/lib/format";
import { builtInFacts, customFacts, scoreFacts, type Fact } from "@/lib/ai-knowledge";
import { rzpEnabled } from "@/lib/razorpay";
import { multiQuote, noMatchQuote, quickQuote, quoteParts, stripQuantity, wantsQuote, type QuoteAnswer } from "@/lib/chat-quote";
import { rankProducts } from "@/lib/product-match";
import { fetchAll } from "@/lib/fetch-all";
import { getBlogPosts } from "@/lib/data";
import { getPagesWithKeywords } from "@/lib/seo-pages";
import { allKeywords } from "@/lib/product-seo";

// Website chat assistant. Answers with a small AI model running on this server
// (Ollama, see deploy/ensure-chat.sh), grounded in the live product catalog.
// If the model isn't available, it falls back to a plain product search reply.

const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODEL = process.env.CHAT_MODEL || "qwen2.5:1.5b";
const MAX_MESSAGES = 8;
const MAX_CHARS = 600;
const AI_HISTORY = 5; // messages the AI reads (the newest one + the last two exchanges)

type ChatMessage = { role: "user" | "assistant"; content: string };

const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });

// Shop facts: built-in (from the site's settings) + the admin's own answers (Admin → AI assistant), cached 1 min.
let factsCache: { at: number; facts: Fact[] } | null = null;
async function allFacts(): Promise<Fact[]> {
  if (factsCache && Date.now() - factsCache.at < 60_000) return factsCache.facts;
  const [{ data }, online, terms, pages, posts] = await Promise.all([
    db().from("ai_knowledge").select("id, question, answer, keywords").eq("is_active", true).limit(300).then((r) => r, () => ({ data: null })),
    rzpEnabled().then((x) => !!x, () => false),
    db().from("site_content").select("value").eq("key", "repair_terms").maybeSingle().then((r) => mergeExtras(r.data?.value ?? null), () => mergeExtras(null)),
    getPagesWithKeywords().catch(() => []),
    getBlogPosts().catch(() => []),
  ]);
  // Pages and blog posts with keywords saved in Admin → SEO, so the chat can point to them.
  const seoFacts: Fact[] = [
    ...pages.map((p) => ({ topic: p.label, keywords: p.keywords, text: `${p.description} Page: ${p.path}` })),
    ...posts.map((p) => ({ topic: p.title, keywords: [...allKeywords(p), ...p.tags], text: `${clip(p.excerpt || p.seo_description || p.title, 250)} Article: /blog/${p.slug}` })),
  ];
  const facts = [...customFacts((data as { id: number; question: string; answer: string; keywords: string | null }[] | null) ?? []), ...builtInFacts({ onlinePayment: online, repair: terms }), ...seoFacts];
  // The owner changed an answer or a shop setting → forget the kept chat answers (see answers below).
  const sign = facts.map((f) => f.text).join("|");
  if (factsCache && sign !== factsCache.facts.map((f) => f.text).join("|")) answers.clear();
  factsCache = { at: Date.now(), facts };
  return facts;
}
type FoundProduct = { id?: string; name: string; slug: string; price: number; mrp: number | null; stock: number; image: string | null; category: string | null; short: string | null; tiers?: unknown; score?: number; icon?: string | null; lead?: string | null };
// "10–15" for products imported to order, null for normal stock.
const leadText = (p: Parameters<typeof importLead>[0]) => { const l = importLead(p); return l && (l.min === l.max ? `${l.max}` : `${l.min}–${l.max}`); };

// The AI model runs on the shop's own server. At most CHAT_MAX_AI answers are written at the same time
// (default 1, as Ollama runs one request at a time here); anyone above that gets the instant
// product-search answer, so a burst of chats never slows the shop.
const CHAT_MAX_AI = Math.max(1, Number(process.env.CHAT_MAX_AI) || 1);
let aiActive = 0;
// The AI is limited to about one core on a 2-core server (deploy/ensure-priority.sh), so it uses one
// thread there; bigger servers keep one core free for the website. CHAT_THREADS overrides this.
// Keep in step with src/lib/welcome-note.ts and deploy/daily-report.mjs: other values make Ollama reload.
const AI_THREADS = Math.max(1, Number(process.env.CHAT_THREADS) || (cpus().length <= 2 ? 1 : cpus().length - 1));

// Settings for every request to the AI. Keep in step with src/lib/welcome-note.ts and
// deploy/daily-report.mjs: if they differ, Ollama reloads the model (about a minute).
const AI_CTX = 3072;
const aiModelSettings = { model: MODEL, keep_alive: -1 } as const; // -1: stay loaded

// Answers to a first question (the quick buttons and the most common questions) are kept for 20 minutes,
// so the next visitor who asks the same thing gets the answer at once instead of waiting for the AI.
const ANSWER_TTL = 20 * 60 * 1000;
const answers = new Map<string, { at: number; text: string }>();
const answerKey = (locale: string, text: string) => `${locale}|${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()}`;
function cachedAnswer(key: string) {
  const hit = answers.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > ANSWER_TTL) { answers.delete(key); return null; }
  return hit.text;
}
function keepAnswer(key: string, text: string) {
  if (text.length < 20) return;
  if (answers.size >= 300) answers.delete(answers.keys().next().value!);
  answers.set(key, { at: Date.now(), text });
}

// Warm-up: when a visitor opens the chat window, the AI reads the fixed start of the prompt while they
// type, so their answer starts sooner. Costs almost nothing when it has already read it. At most every 30 s,
// and never while it is answering someone.
let lastWarm = 0;
async function warmUp() {
  if (aiActive > 0 || Date.now() - lastWarm < 30_000) return;
  lastWarm = Date.now();
  const { categories } = await catalog().catch(() => ({ categories: [] as { name: string; slug: string }[] }));
  await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...aiModelSettings, stream: false, options: { num_predict: 1, num_ctx: AI_CTX, num_thread: AI_THREADS }, messages: [{ role: "system", content: promptStart(categories) }] }),
    signal: AbortSignal.timeout(120_000),
  }).catch(() => {});
}

// Simple per-visitor limit so the chat can't be abused.
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 25) return false;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}


// The whole active catalogue, cached for 2 minutes (a few hundred rows) and ranked in memory by
// lib/product-match.ts – much better than a database text search for chat messages like
// "price of 5 SMPS 24V 5A" or "hot air rework station quote".
type CatalogRow = {
  id: string; name: string; slug: string; price: number | string; mrp: number | string | null; stock: number;
  image_url: string | null; images: string[] | null; short_description: string | null; price_tiers: unknown;
  sku: string | null; brand: string | null; equivalents?: string | null; search_keywords?: string | null; focus_keyword?: string | null; lead_days_min?: number | null; lead_days_max?: number | null;
  category: { name: string; icon: string | null } | null;
};
let catalogSign = "";
let catalogCache: { at: number; rows: CatalogRow[]; categories: { name: string; slug: string }[] } | null = null;
async function catalog() {
  if (catalogCache && Date.now() - catalogCache.at < 120_000) return catalogCache;
  const supabase = db();
  const cols = "id, name, slug, price, mrp, stock, image_url, images, short_description, price_tiers, sku, brand, category:categories(name, icon)";
  // Read page by page: the database returns at most 1,000 products per request.
  const read = (fields: string) => fetchAll<CatalogRow>((from, to) => supabase.from("products").select(fields).eq("is_active", true).order("id").range(from, to), { max: 5000 });
  const [cats, full] = await Promise.all([
    supabase.from("categories").select("name, slug").order("sort_order"),
    read(`${cols}, equivalents, search_keywords, focus_keyword, lead_days_min, lead_days_max`),
  ]);
  // Newer columns may not exist yet: search keywords came with updates 041/042, "equivalents" with 009.
  let found = full;
  if (found.error) found = await read(`${cols}, equivalents, search_keywords, focus_keyword`);
  if (found.error) found = await read(`${cols}, equivalents, search_keywords`);
  if (found.error) found = await read(`${cols}, equivalents`);
  if (found.error) found = await read(cols);
  const rows = found.error ? null : found.data;
  if (!rows) return catalogCache ?? { at: 0, rows: [], categories: [] };
  // A price, stock or product changed → forget the kept answers, so none shows an old price.
  const sign = rows.map((r) => `${r.id}:${r.price}:${r.stock}`).join(",");
  if (sign !== catalogSign) answers.clear();
  catalogSign = sign;
  catalogCache = { at: Date.now(), rows, categories: (cats.data ?? []) as { name: string; slug: string }[] };
  return catalogCache;
}

async function findProducts(text: string): Promise<{ products: FoundProduct[]; categories: { name: string; slug: string }[] }> {
  const { rows, categories } = await catalog();
  const ranked = rankProducts(rows.map((r) => ({ ...r, price: Number(r.price), category: r.category?.name ?? null, keywords: [r.focus_keyword, r.search_keywords].filter(Boolean).join(", "), row: r })), text);
  const products = ranked.map(({ row: p, score }) => ({
    name: p.name, slug: p.slug, price: Number(p.price), mrp: p.mrp == null ? null : Number(p.mrp), stock: p.stock,
    image: productImage(p), category: p.category?.name ?? null, short: p.short_description,
    tiers: p.price_tiers, score, id: p.id, icon: p.category?.icon ?? null,
    lead: leadText(p),
  }));
  return { products, categories };
}

// Speed: on this small CPU the AI reads about 30–60 words of prompt per second before it writes
// anything, so only the top products and short descriptions go into the prompt (the chat window
// still shows the product cards straight away).
const PROMPT_PRODUCTS = 4;
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

// The fixed start of the prompt (rules + categories). The AI keeps its reading of the last prompt, so
// when this part is unchanged it only has to read the short part after it (see warmUp below).
function promptStart(categories: { name: string; slug: string }[]) {
  return `You are the friendly shopping assistant of ${STORE.name} (pcbdukaan.com), an Indian online store for industrial electronics: control boards, SMPS power supplies, VFD and motor drive boards, PLC and I/O modules, load cells and weighing, industrial sensors, relays and power components, HMIs, communication modules and test tools. ${STORE.name} also repairs faulty industrial PCBs.

Rules:
- Keep answers short and friendly: at most 4 sentences, plus a short bullet list of products if useful.
- If the request is vague (e.g. just "SMPS" or "relay"), suggest the closest products AND ask one short question: voltage, current/power, brand/model or quantity.
- An OWNER'S ANSWER in SHOP FACTS is how the shop owner answers that kind of question: if it fits the customer's message, use it and keep its facts, prices and links exactly.
- Questions about delivery, payment, GST invoices, returns, warranty, repairs, bulk orders or the account: answer ONLY from SHOP FACTS below, in your own short words, with the page link given there. If SHOP FACTS don't cover it, say you'll need a person to check and give the contact email.
- Never promise a delivery date, discount or stock that isn't stated. For an existing order, point to /track and the order emails.
- Only recommend products from the PRODUCTS list below. Never invent products, prices, stock or specifications.
- When you mention a product, copy its price EXACTLY as written in the list (one price, never a range or estimate) and its link exactly as written (for example /products/smps-24v-5a-din).
- If nothing in the list fits, say so honestly and suggest a category page from CATEGORIES or emailing ${STORE.email}.
- For a faulty, burnt or damaged board, offer the PCB repair service and always include the link /pcb-repair (upload photos, free quote within 1–2 working days).
- Prices in the list EXCLUDE GST; 18% GST is added at checkout. Customers must log in to buy.
- If the customer wants a quotation or a total, ask for the exact product and quantity (e.g. "10 pcs") – the chat then shows an exact quotation. Never calculate totals yourself.
- Reply in the customer's language (English, Hindi or Hinglish). Politely decline unrelated topics.

CATEGORIES:
${categories.map((c) => `- ${c.name}: /category/${c.slug}`).join("\n")}

`;
}

function systemPrompt(products: FoundProduct[], categories: { name: string; slug: string }[], facts: Fact[] = []) {
  const list = products.length
    ? products.slice(0, PROMPT_PRODUCTS).map((p) => `- ${p.name} | ${onRequest(p) ? "PRICE ON REQUEST (customer uses the Request price form on the product page)" : `${formatINR(p.price)}${p.stock > 0 ? (p.lead ? ` | IMPORTED TO ORDER, dispatched in ${p.lead} working days` : "") : " | OUT OF STOCK"}`} | link: /products/${p.slug}${p.short ? ` | ${clip(p.short, 100)}` : ""}`).join("\n")
    : "(no matching products found for this message)";
  return `${promptStart(categories)}SHOP FACTS:
${facts.length ? facts.map((f) => `- ${f.custom ? `OWNER'S ANSWER to "${f.topic}"` : f.topic}: ${clip(f.text, 400)}`).join("\n") : "(none needed for this message)"}

PRODUCTS matching the customer's message:
${list}`;
}

function fallbackReply(products: FoundProduct[], categories: { name: string; slug: string }[], facts: Fact[] = []) {
  if (facts.length && (!products.length || facts[0].custom)) return facts[0].text;
  if (products.length) {
    return `Here are the closest matches — tap one to see details. Tell me the voltage, current, capacity or model you need and I'll narrow it down.`;
  }
  return `I couldn't find an exact match. You can browse:\n${categories.slice(0, 6).map((c) => `- ${c.name}: /category/${c.slug}`).join("\n")}\n\nFor a faulty board, try our PCB repair service: /pcb-repair. Or email ${STORE.email}.`;
}

export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  if (!allowed(ip)) {
    return new Response("You're sending messages very quickly — please wait a few minutes and try again.", { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (body?.warm === true) {
    warmUp().catch(() => {});
    return new Response(null, { status: 204 });
  }
  const messages: ChatMessage[] = Array.isArray(body?.messages)
    ? body.messages
        .filter((m: ChatMessage) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
        .slice(-MAX_MESSAGES)
        .map((m: ChatMessage) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    : [];
  const LANGS: Record<string, string> = { hi: "Hindi", ur: "Urdu", fr: "French", ko: "Korean", ja: "Japanese", zh: "Simplified Chinese" };
  const replyLanguage = typeof body?.locale === "string" ? LANGS[body.locale] : undefined;
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser) return new Response("Please type a message.", { status: 400 });

  // Search the last message; a follow-up without product words ("make it 20") uses the previous one too.
  const userTexts = messages.filter((m) => m.role === "user").slice(-2).map((m) => stripQuantity(m.content)).join(" ");
  const none = { products: [] as FoundProduct[], categories: [] as { name: string; slug: string }[] };
  const [{ products, categories }, facts, scored] = await Promise.all([
    findProducts(stripQuantity(lastUser.content)).then((r) => (r.products.length ? r : findProducts(userTexts))).catch(() => none),
    allFacts().then((f) => scoreFacts(lastUser.content, f, 3)).catch(() => [] as { f: Fact; score: number }[]),
  ]).then(([found, scored]) => [found, scored.map((x) => x.f), scored] as const);
  // Price / quote with a quantity → instant exact quotation from the catalogue (see lib/chat-quote.ts).
  // Several products with quantities in one message ("10 SMPS 24V and 5 relay 24V") → one combined quotation.
  let quote: QuoteAnswer | null = null;
  const parts = wantsQuote(lastUser.content) ? quoteParts(lastUser.content).slice(0, 6) : [];
  if (parts.length >= 2) {
    const found = await Promise.all(parts.map((p) => findProducts(p.text).then((r) => r.products, () => [] as FoundProduct[])));
    quote = multiQuote(parts.map((p, i) => ({ ...p, products: found[i] })));
  }
  quote ??= quickQuote(lastUser.content, products);
  // A price question with no product match ("I need a quotation", or a part we don't list): instant answer too.
  if (!products.length) quote ??= noMatchQuote(lastUser.content);
  // Remember the question (no personal data), the chat's reply and the customer's 👍/👎 (see lib below), so the
  // admin can approve good replies or correct bad ones in Admin → AI assistant – that's how the chat learns.
  const turn = randomUUID();
  let logged: Promise<unknown> | null = null;
  const remember = (mode: string, answer?: string) => {
    const args = { p_question: lastUser.content, p_products: products.length, p_knowledge: facts.length, p_mode: mode };
    logged = Promise.resolve(db().rpc("log_chat_turn", { ...args, p_key: turn, p_answer: answer ?? null }))
      // Database update 039 not applied yet: keep logging the question the old way.
      .then((r) => (r.error ? db().rpc("log_chat_question", args) : r))
      .catch(() => {});
  };
  const rememberAnswer = (answer: string) => {
    const text = answer.replace(/\u200B/g, "").trim();
    if (text) (logged ?? Promise.resolve()).then(() => db().rpc("save_chat_answer", { p_key: turn, p_answer: text })).then(() => {}, () => {});
  };
  // Counts how often each of the admin's own answers is used (shown in Admin → AI assistant).
  const countUse = (list: Fact[]) => {
    const ids = list.filter((f) => f.custom && f.id).map((f) => f.id!);
    if (ids.length) Promise.resolve(db().rpc("count_knowledge_use", { p_ids: ids })).then(() => {}, () => {});
  };

  // Product cards under the answer (without the price breaks and search score used for quotes).
  const card = (list: FoundProduct[]) => encodeURIComponent(JSON.stringify(list.slice(0, 4).map((p) => ({
    name: p.name, slug: p.slug, price: p.price, mrp: p.mrp, stock: p.stock, image: p.image, category: p.category, short: p.short,
  }))));
  const headers = {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Accel-Buffering": "no",
    "X-Chat-Products": card(products),
    "X-Chat-Turn": turn,
  };

  if (quote) {
    remember("quote", quote.reply);
    const shown = quote.products as FoundProduct[];
    return new Response(quote.reply, {
      headers: { ...headers, "X-Chat-Products": card(shown), "X-Chat-Mode": "quote", ...(quote.quote ? { "X-Chat-Quote": encodeURIComponent(JSON.stringify(quote.quote)) } : {}) },
    });
  }

  // A clear match with one of the shop's own answers (Admin → AI assistant) and no product question:
  // reply with that answer word for word, instantly – the small AI model can garble short facts.
  const top = scored[0];
  if (!replyLanguage && !products.length && top?.f.custom && top.score >= 3 && (scored.length === 1 || scored[1].score < top.score)) {
    remember("faq", top.f.text);
    countUse([top.f]);
    return new Response(top.f.text, { headers: { ...headers, "X-Chat-Mode": "faq" } });
  }

  // Same first question asked recently → the same answer, instantly.
  const firstQuestion = messages.filter((m) => m.role === "user").length === 1;
  const key = firstQuestion ? answerKey(replyLanguage ?? "en", lastUser.content) : null;
  const saved = key ? cachedAnswer(key) : null;
  if (saved) {
    remember("cache", saved);
    return new Response(saved, { headers: { ...headers, "X-Chat-Mode": "cache" } });
  }

  if (aiActive >= CHAT_MAX_AI) {
    const reply = fallbackReply(products, categories, facts);
    remember("busy", reply);
    return new Response(reply, { headers: { ...headers, "X-Chat-Mode": "busy" } });
  }
  remember("ai");
  countUse(facts);
  // Shown in the chat window at once while the AI writes its fuller answer (replaced by it).
  const quick = fallbackReply(products, categories, facts);
  aiActive++;
  let released = false;
  const release = () => { if (!released) { released = true; aiActive--; } };

  // Answer at once: the response (with the matching products in its header) starts immediately, and the
  // AI's text follows as it is written. If the AI is unavailable, the product-search answer is sent instead.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 90_000);
  let reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  let buffer = "";
  let written = "";
  const finish = () => { clearTimeout(timer); release(); };
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      // An invisible character makes the server send the response (and the product list) right away,
      // instead of waiting for the AI's first word. The chat window removes it.
      controller.enqueue(encoder.encode("\u200B"));
      try {
        const upstream = await fetch(`${OLLAMA_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...aiModelSettings, // stays loaded: reloading the model takes about a minute and loses its prompt cache
            stream: true,
            // num_predict: a 4-sentence answer fits in about 200 words-pieces; shorter limit = it finishes sooner.
            options: { temperature: 0.1, num_predict: 240, num_ctx: AI_CTX, num_thread: AI_THREADS },
            // Only the last few messages: every extra word is read by the AI before it starts writing.
            messages: [{ role: "system", content: systemPrompt(products, categories, facts) + (replyLanguage ? `\n\nThe customer is browsing the site in ${replyLanguage}: reply in ${replyLanguage} unless they write in another language. Keep product names, prices and links exactly as written.` : "") }, ...messages.slice(-AI_HISTORY).map((m) => ({ ...m, content: clip(m.content, 400) }))],
          }),
          signal: abort.signal,
        });
        if (!upstream.ok || !upstream.body) throw new Error(`ollama ${upstream.status}`);
        reader = upstream.body.getReader();
      } catch {
        finish();
        const reply = fallbackReply(products, categories, facts);
        rememberAnswer(reply);
        controller.enqueue(encoder.encode(reply));
        controller.close();
      }
    },
    // Convert Ollama's line-by-line JSON into plain streamed text.
    async pull(controller) {
      if (!reader) return;
      let value: Uint8Array | undefined, done = false;
      try {
        ({ value, done } = await reader.read());
      } catch {
        finish();
        rememberAnswer(written);
        controller.close();
        return;
      }
      if (done) {
        finish();
        rememberAnswer(written);
        if (key) keepAnswer(key, written.trim());
        controller.close();
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const chunk = JSON.parse(line);
          if (chunk.message?.content) {
            written += chunk.message.content;
            controller.enqueue(encoder.encode(chunk.message.content));
          }
        } catch {
          /* ignore partial lines */
        }
      }
    },
    cancel() {
      finish();
      rememberAnswer(written); // the visitor closed the chat mid-answer: keep what was written
      abort.abort();
      reader?.cancel().catch(() => {});
    },
  });
  return new Response(stream, { headers: { ...headers, "X-Chat-Mode": "ai", "X-Chat-Quick": encodeURIComponent(quick) } });
}
