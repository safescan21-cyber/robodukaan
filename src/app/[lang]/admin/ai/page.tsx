"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { adminButton, adminField } from "@/lib/admin";

type Entry = { id: number; question: string; answer: string; keywords: string | null; is_active: boolean; updated_at: string; times_used?: number };
// One saved customer question. answer / helpful / status come with database update 039.
type Asked = { id: number; question: string; products: number; knowledge: number; mode: string | null; created_at: string; answer?: string | null; helpful?: boolean | null; status?: string };
// The same question asked several times is shown once, with how often and the customers' 👍/👎.
type Group = { key: string; question: string; rows: Asked[]; answer: string | null; mode: string | null; up: number; down: number; open: boolean; last: string };
type Filter = "review" | "down" | "all";

const groupKey = (q: string) => q.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
function groupAsked(rows: Asked[]): Group[] {
  const map = new Map<string, Group>();
  for (const r of rows) { // newest first
    const key = groupKey(r.question) || String(r.id);
    let g = map.get(key);
    if (!g) map.set(key, (g = { key, question: r.question, rows: [], answer: null, mode: r.mode, up: 0, down: 0, open: false, last: r.created_at }));
    g.rows.push(r);
    if (!g.answer && r.answer) { g.answer = r.answer; g.mode = r.mode; }
    if (r.helpful === true) g.up++;
    if (r.helpful === false) g.down++;
    if ((r.status ?? "new") === "new") g.open = true;
  }
  return [...map.values()];
}

// Admin → AI assistant: teach the website chat your own answers, see what customers ask, test it.
export default function AiAssistantPage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [asked, setAsked] = useState<Asked[]>([]);
  const [filter, setFilter] = useState<Filter>("review");
  const [showAll, setShowAll] = useState(false);
  // fromIds: the customer questions this answer was written for (marked as taught when saved).
  const [edit, setEdit] = useState<(Partial<Entry> & { fromIds?: number[]; fromChat?: boolean }) | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [test, setTest] = useState({ q: "", a: "", busy: false });

  const load = useCallback(async () => {
    const sb = getSupabase();
    const [k, q] = await Promise.all([
      sb.from("ai_knowledge").select("*").order("updated_at", { ascending: false }),
      sb.from("chat_questions").select("*").order("created_at", { ascending: false }).limit(1000),
    ]);
    if (k.error) setMsg({ ok: false, text: k.error.message.includes("ai_knowledge") ? "Database update 025 is needed first." : k.error.message });
    setEntries((k.data as Entry[]) ?? []);
    setAsked((q.data as Asked[]) ?? []);
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!edit) return;
    const row = { question: (edit.question ?? "").trim(), answer: (edit.answer ?? "").trim(), keywords: (edit.keywords ?? "").trim() || null, is_active: edit.is_active ?? true, updated_at: new Date().toISOString() };
    if (row.question.length < 3 || row.answer.length < 2) return setMsg({ ok: false, text: "Please write the question and the answer." });
    const sb = getSupabase();
    const res = edit.id ? await sb.from("ai_knowledge").update(row).eq("id", edit.id).select("id").single() : await sb.from("ai_knowledge").insert(row).select("id").single();
    if (res.error) return setMsg({ ok: false, text: res.error.message });
    if (edit.fromIds?.length) await markAsked(edit.fromIds, "taught", (res.data as { id: number }).id);
    setMsg({ ok: true, text: "Saved – the assistant uses it within a minute." });
    setEdit(null);
    load();
  }

  // Marks customer questions as taught (with the answer written for them) or ignored, so the list empties.
  async function markAsked(ids: number[], status: "taught" | "ignored", knowledgeId?: number) {
    const { error } = await getSupabase().from("chat_questions").update({ status, reviewed_at: new Date().toISOString(), ...(knowledgeId ? { knowledge_id: knowledgeId } : {}) }).in("id", ids);
    if (error) setMsg({ ok: false, text: error.message.includes("status") ? "Database update 039 is needed first." : error.message });
  }

  function teach(g: Group, useChatReply: boolean) {
    setEdit({ question: g.question, answer: useChatReply ? g.answer ?? "" : "", keywords: "", is_active: true, fromIds: g.rows.map((r) => r.id), fromChat: useChatReply });
    setTimeout(() => document.getElementById("answer-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  async function ignore(g: Group) {
    await markAsked(g.rows.map((r) => r.id), "ignored");
    load();
  }

  async function remove(id: number) {
    if (!confirm("Delete this answer?")) return;
    await getSupabase().from("ai_knowledge").delete().eq("id", id);
    load();
  }

  async function runTest() {
    if (!test.q.trim()) return;
    setTest((t) => ({ ...t, busy: true, a: "" }));
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ role: "user", content: test.q.trim() }] }) });
      const reader = res.body!.getReader();
      const dec = new TextDecoder();
      let a = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        a = (a + dec.decode(value, { stream: true })).replace(/^​/, "");
        setTest((t) => ({ ...t, a }));
      }
    } catch {
      setTest((t) => ({ ...t, a: "The assistant didn't answer – try again in a minute." }));
    }
    setTest((t) => ({ ...t, busy: false }));
  }

  const groups = groupAsked(asked);
  const reviewable = (g: Group) => g.open && g.mode !== "quote" && g.mode !== "faq";
  const shownGroups = groups
    .filter((g) => (filter === "review" ? reviewable(g) : filter === "down" ? g.down > 0 : true))
    .sort((a, b) => filter === "all" ? 0 : (b.down - a.down) || (b.rows.length - a.rows.length) || b.last.localeCompare(a.last));
  const monthAgo = Date.now() - 30 * 864e5;
  const recent = asked.filter((q) => new Date(q.created_at).getTime() > monthAgo);
  const ups = recent.filter((q) => q.helpful === true).length;
  const downs = recent.filter((q) => q.helpful === false).length;
  const toReview = groups.filter(reviewable).length;
  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-bold">AI assistant</h1>
      <p className="text-sm text-slate-600">The chat on your website already knows your products, prices, stock, delivery, payment, GST invoices, returns, warranty, repair service and prices, bulk orders and contact details. Add your own answers here for anything else customers ask – the assistant uses them word for word. It never invents prices or policies.</p>
      {msg && <p role="status" className={`rounded-md p-3 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}

      <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
        <h2 className="mb-2 font-semibold">Try the assistant</h2>
        <div className="flex gap-2">
          <input value={test.q} onChange={(e) => setTest((t) => ({ ...t, q: e.target.value }))} onKeyDown={(e) => { if (e.key === "Enter") runTest(); }} placeholder="e.g. Do you give GST invoice? / VFD repair price / order kab milega" className={adminField} />
          <button type="button" onClick={runTest} disabled={test.busy} className={`${adminButton} mt-1 shrink-0`}>{test.busy ? "…" : "Ask"}</button>
        </div>
        {test.a && <p className="mt-3 whitespace-pre-line rounded bg-slate-50 p-3 text-sm">{test.a}</p>}
      </section>

      <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Your answers ({entries?.length ?? 0})</h2>
          <button type="button" onClick={() => setEdit({ question: "", answer: "", keywords: "", is_active: true })} className={adminButton}>+ Add an answer</button>
        </div>
        {edit && (
          <form id="answer-form" onSubmit={save} className="mb-4 scroll-mt-4 space-y-3 rounded-md bg-slate-50 p-3 ring-1 ring-slate-200">
            <label className="block text-sm font-medium">Customer question<input value={edit.question ?? ""} onChange={(e) => setEdit({ ...edit, question: e.target.value })} maxLength={300} placeholder="e.g. Do you have a shop I can visit?" className={adminField} /></label>
            {edit.fromChat && <p className="rounded bg-amber-50 p-2 text-xs text-amber-900">This is the chat’s own reply. Check it before saving: the chat will send your saved answer word for word, so fix any price, stock or link that may change – product prices are better left to the live catalogue.</p>}
            <label className="block text-sm font-medium">Your answer<textarea value={edit.answer ?? ""} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} maxLength={1500} rows={4} placeholder="Write it as you would reply to the customer. Add page links like /pcb-repair if useful." className={adminField} /></label>
            <label className="block text-sm font-medium">Extra words customers might use <span className="font-normal text-slate-500">(optional, comma separated – Hindi/Hinglish too)</span><input value={edit.keywords ?? ""} onChange={(e) => setEdit({ ...edit, keywords: e.target.value })} maxLength={300} placeholder="shop, visit, address, dukaan, office" className={adminField} /></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.is_active ?? true} onChange={(e) => setEdit({ ...edit, is_active: e.target.checked })} className="h-4 w-4 accent-brand-600" />Active</label>
            <div className="flex gap-2"><button className={adminButton}>Save</button><button type="button" onClick={() => setEdit(null)} className="rounded-md px-4 py-2 text-sm ring-1 ring-slate-300">Cancel</button></div>
          </form>
        )}
        {entries && entries.length === 0 && !edit && <p className="text-sm text-slate-500">No answers yet. Look at “Learn from customer chats” below and teach the ones the assistant couldn’t answer.</p>}
        <ul className="divide-y divide-slate-100">
          {entries?.map((e) => (
            <li key={e.id} className="py-3 text-sm">
              <p className="font-semibold">{e.question} {!e.is_active && <span className="ms-1 rounded bg-slate-200 px-1.5 text-xs font-normal">off</span>}</p>
              <p className="mt-1 whitespace-pre-line text-slate-700">{e.answer}</p>
              {e.keywords && <p className="mt-1 text-xs text-slate-500">Words: {e.keywords}</p>}
              {!!e.times_used && <p className="mt-1 text-xs text-slate-500">Used by the chat {e.times_used} {e.times_used === 1 ? "time" : "times"}</p>}
              <div className="mt-1 flex gap-3 text-xs"><button type="button" onClick={() => setEdit(e)} className="font-semibold text-brand-700 hover:underline">Edit</button><button type="button" onClick={() => remove(e.id)} className="text-red-600 hover:underline">Delete</button></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-md bg-white p-4 ring-1 ring-slate-200">
        <h2 className="font-semibold">Learn from customer chats</h2>
        <p className="mt-1 text-sm text-slate-600">What customers asked, what the chat replied, and whether they tapped 👍 or 👎. Approve a good reply or write a better one – the chat then answers that kind of question your way. {toReview} to review · last 30 days: {recent.length} questions, 👍 {ups}, 👎 {downs}.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm" role="tablist">
          {([["review", `To review (${toReview})`], ["down", "Customers tapped 👎"], ["all", "All questions"]] as [Filter, string][]).map(([f, label]) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => { setFilter(f); setShowAll(false); }} className={`rounded-full px-3 py-1 ring-1 ${filter === f ? "bg-brand-700 text-white ring-brand-700" : "ring-slate-300 hover:bg-slate-50"}`}>{label}</button>
          ))}
        </div>
        <p className="mb-2 mt-2 text-xs text-slate-500">Last 90 days. Phone numbers and email addresses in questions are removed automatically. Instant quotations aren’t listed under “To review”: they come from your live prices.</p>
        {shownGroups.length === 0 ? <p className="text-sm text-slate-500">{filter === "review" ? "Nothing to review right now." : "Nothing here yet."}</p> : (
          <ul className="divide-y divide-slate-100 text-sm">
            {(showAll ? shownGroups : shownGroups.slice(0, 40)).map((g) => (
              <li key={g.key} className="py-3">
                <p className="font-semibold">{g.question}</p>
                <p className="text-xs text-slate-500">
                  {g.rows.length > 1 ? `Asked ${g.rows.length} times · last ` : ""}{new Date(g.last).toLocaleString("en-IN")}
                  {g.up > 0 && ` · 👍 ${g.up}`}{g.down > 0 && <span className="font-semibold text-red-600"> · 👎 {g.down}</span>}
                  {g.mode === "busy" && " · chat was busy"}{g.mode === "faq" && " · answered with your answer"}{g.mode === "quote" && " · instant quotation"}
                  {!g.open && (g.rows.some((r) => r.status === "taught") ? " · taught ✓" : " · ignored")}
                </p>
                {g.answer ? (
                  <details className="mt-1 rounded bg-slate-50 p-2 text-slate-700">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-600">Chat replied: <span className="font-normal">{g.answer.slice(0, 110)}{g.answer.length > 110 ? "…" : ""}</span></summary>
                    <p className="mt-1 whitespace-pre-line">{g.answer}</p>
                  </details>
                ) : <p className="mt-1 text-xs text-slate-400">The chat’s reply wasn’t saved for this one.</p>}
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {g.answer && g.mode !== "quote" && <button type="button" onClick={() => teach(g, true)} className="rounded bg-emerald-50 px-2 py-1 font-semibold text-emerald-800 ring-1 ring-emerald-200">✓ Approve the chat’s reply</button>}
                  <button type="button" onClick={() => teach(g, false)} className="rounded bg-brand-50 px-2 py-1 font-semibold text-brand-700 ring-1 ring-brand-200">✎ Write my answer</button>
                  {g.open && <button type="button" onClick={() => ignore(g)} className="rounded px-2 py-1 text-slate-600 ring-1 ring-slate-300">Ignore</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
        {!showAll && shownGroups.length > 40 && <button type="button" onClick={() => setShowAll(true)} className="mt-2 text-sm font-semibold text-brand-700 hover:underline">Show all {shownGroups.length}</button>}
      </section>
    </div>
  );
}
