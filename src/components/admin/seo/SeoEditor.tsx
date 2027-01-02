"use client";

import { useState } from "react";
import { adminField } from "@/lib/admin";
import {
  FOCUS_KEYWORD_MAX, SEARCH_KEYWORDS_MAX, SEO_DESCRIPTION_LIMIT, SEO_TITLE_LIMIT, cleanSeoFields, type SeoFields,
} from "@/lib/product-seo";

export type SeoDraft = { seo_title: string; seo_description: string; search_keywords: string; focus_keyword: string };
export const toDraft = (f: SeoFields | null | undefined): SeoDraft => ({
  seo_title: f?.seo_title ?? "", seo_description: f?.seo_description ?? "",
  search_keywords: f?.search_keywords ?? "", focus_keyword: f?.focus_keyword ?? "",
});

const len = (s: string) => s.replace(/\s+/g, " ").trim().length;

function Counter({ n, max }: { n: number; max: number }) {
  return <span className={`text-xs font-normal tabular-nums ${n > max ? "font-semibold text-red-600" : n ? "text-emerald-700" : "text-slate-500"}`}>{n}/{max}</span>;
}

// How the page looks in Google, updated while typing.
export function GooglePreview({ path, title, description }: { path: string; title: string; description: string }) {
  const crumbs = path.split("/").filter(Boolean);
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()} …` : s);
  return (
    <div className="rounded-md border border-slate-200 bg-white p-3" aria-label="Google preview">
      <p className="text-xs font-semibold uppercase text-slate-500">Preview in Google</p>
      <p className="mt-2 truncate text-xs text-slate-600">pcbdukaan.com{crumbs.map((c) => ` › ${c}`).join("")}</p>
      <p className="text-lg leading-snug text-[#1a0dab]">{cut(title, SEO_TITLE_LIMIT)}</p>
      <p className="text-sm text-slate-700">{cut(description, SEO_DESCRIPTION_LIMIT)}</p>
    </div>
  );
}

// The four SEO boxes with counters and the live preview; used by Products, Pages and Posts.
export function SeoInputs({ draft, onChange, path, usualTitle, usualDescription, shownTitle }: {
  draft: SeoDraft;
  onChange: (d: SeoDraft) => void;
  path: string;
  usualTitle: string;                         // shown when the SEO title is empty
  usualDescription: string;                   // shown when the SEO description is empty
  shownTitle?: (seoTitle: string) => string;  // the title as the page shows it, when it adds the shop name
}) {
  const set = (k: keyof SeoDraft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...draft, [k]: e.target.value });
  const typed = draft.seo_title.replace(/\s+/g, " ").trim();
  const title = typed ? shownTitle?.(typed) ?? typed : usualTitle;
  const description = draft.seo_description.replace(/\s+/g, " ").trim() || usualDescription;
  const focus = draft.focus_keyword.trim().toLowerCase();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3">
        <label className="block text-sm font-medium">
          <span className="flex justify-between">SEO title <Counter n={len(draft.seo_title)} max={SEO_TITLE_LIMIT} /></span>
          <input value={draft.seo_title} onChange={set("seo_title")} maxLength={SEO_TITLE_LIMIT} placeholder={usualTitle} className={adminField} />
        </label>
        <label className="block text-sm font-medium">
          <span className="flex justify-between">SEO description <Counter n={len(draft.seo_description)} max={SEO_DESCRIPTION_LIMIT} /></span>
          <textarea value={draft.seo_description} onChange={set("seo_description")} maxLength={SEO_DESCRIPTION_LIMIT} rows={3} placeholder={usualDescription} className={adminField} />
        </label>
        <label className="block text-sm font-medium">Focus keyword
          <input value={draft.focus_keyword} onChange={set("focus_keyword")} maxLength={FOCUS_KEYWORD_MAX} placeholder="the one phrase this page should be found for" className={adminField} />
        </label>
        <label className="block text-sm font-medium">Search keywords
          <input value={draft.search_keywords} onChange={set("search_keywords")} maxLength={SEARCH_KEYWORDS_MAX} placeholder="comma separated: other names, spellings, part numbers" className={adminField} />
          <span className="mt-1 block text-xs font-normal text-slate-500">Used by the site search and the chat assistant.</span>
        </label>
      </div>
      <div className="space-y-3">
        <GooglePreview path={path} title={title} description={description} />
        {focus && (
          <ul className="space-y-1 text-sm">
            {[["title", title], ["description", description]].map(([k, text]) => {
              const ok = text.toLowerCase().includes(focus);
              return <li key={k} className={ok ? "text-emerald-700" : "text-amber-700"}>{ok ? "✓" : "✕"} Focus keyword {ok ? "is" : "is not"} in the {k}</li>;
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// One product or page: the boxes plus Save and Cancel. `save` returns an error message, or null when saved.
export function SeoEditor({ saved, save, onClose, ...rest }: Omit<React.ComponentProps<typeof SeoInputs>, "draft" | "onChange"> & {
  saved: SeoFields | null | undefined;
  save: (values: Required<SeoFields>) => Promise<string | null>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<SeoDraft>(() => toDraft(saved));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = cleanSeoFields(draft, saved ?? {});
    if ("error" in r) return setError(r.error);
    setBusy(true); setError(null);
    const message = await save(r.values);
    setBusy(false);
    if (message) setError(message); else onClose();
  }
  return (
    <form onSubmit={submit} className="space-y-4 border-t border-slate-200 bg-slate-50 p-4">
      <SeoInputs draft={draft} onChange={setDraft} {...rest} />
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
        <button type="button" onClick={onClose} className="rounded-md bg-white px-4 py-2 text-sm ring-1 ring-slate-300">Cancel</button>
      </div>
    </form>
  );
}

const PARTS = [["seo_title", "Title"], ["seo_description", "Description"], ["search_keywords", "Keywords"], ["focus_keyword", "Focus"]] as const;
// Which of the four fields are filled in.
export function SeoBadges({ row }: { row: SeoFields | null | undefined }) {
  return (
    <span className="flex flex-wrap gap-1">
      {PARTS.map(([k, label]) => {
        const ok = !!row?.[k]?.trim();
        return <span key={k} className={`rounded px-1.5 py-0.5 text-xs ${ok ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-500"}`}>{ok ? "✓" : "–"} {label}</span>;
      })}
    </span>
  );
}

// Messages for a database that doesn't have update 042 yet, and for saves the database didn't accept.
export const dbMessage = (m: string) =>
  /focus_keyword|page_seo|blog_posts/.test(m) && /does not exist|schema cache|could not find/i.test(m) ? "The database needs update 042 first. It is applied with the next website update." : m;
export const NOT_SAVED = "Nothing was saved. Log out and in again, then retry (only admins can change this).";
