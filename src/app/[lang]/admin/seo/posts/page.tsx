"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { revalidateCatalog } from "@/lib/admin";
import { fetchAll } from "@/lib/fetch-all";
import { formatDate } from "@/lib/format";
import { PostForm } from "@/components/admin/seo/PostForm";
import { NOT_SAVED, SeoBadges, dbMessage } from "@/components/admin/seo/SeoEditor";
import type { BlogPost, BlogPostCard } from "@/lib/types";

const COLS = "id, slug, title, excerpt, cover_image, cover_alt, tags, seo_title, seo_description, search_keywords, focus_keyword, is_published, published_at, created_at, updated_at";

// Admin → SEO → Posts: write blog articles, keep them as drafts, publish them on /blog.
export default function SeoPostsPage() {
  const [rows, setRows] = useState<BlogPostCard[] | null>(null);
  const [editing, setEditing] = useState<BlogPost | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await fetchAll<BlogPostCard>((from, to) => getSupabase().from("blog_posts").select(COLS).order("updated_at", { ascending: false }).order("id").range(from, to));
    setError(error ? dbMessage(error.message) : null);
    setRows(data);
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function open(id: string) {
    setError(null); setMessage(null);
    const { data, error } = await getSupabase().from("blog_posts").select("*").eq("id", id).maybeSingle();
    if (error || !data) return setError(error ? dbMessage(error.message) : "This post no longer exists.");
    setEditing(data as BlogPost);
    window.scrollTo({ top: 0 });
  }

  async function remove(p: BlogPostCard) {
    if (!window.confirm(`Delete “${p.title}” for good? This can't be undone.`)) return;
    setMessage(null);
    const { data, error } = await getSupabase().from("blog_posts").delete().eq("id", p.id).select("id");
    if (error || !data?.length) return setError(error ? dbMessage(error.message) : NOT_SAVED);
    revalidateCatalog(p.is_published ? [`/blog/${p.slug}`, "/blog"] : []);
    setMessage("Post deleted.");
    load();
  }

  if (editing) {
    const post = editing === "new" ? null : editing;
    return <PostForm key={post?.id ?? "new"} post={post} onClose={() => setEditing(null)} onSaved={(m) => { setEditing(null); setMessage(m); window.scrollTo({ top: 0 }); load(); }} />;
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">Articles shown on <a href="/blog" target="_blank" className="text-brand-700 hover:underline">/blog</a>. Drafts are visible only here.</p>
        <button type="button" onClick={() => { setMessage(null); setEditing("new"); }} className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">New post</button>
      </div>
      {message && <p role="status" className="rounded bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {rows === null && <div className="h-32 animate-pulse rounded-md bg-slate-100" />}
      {rows?.length === 0 && !error && <p className="rounded-md bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">No posts yet. Start with a question customers often ask you.</p>}
      {!!rows?.length && (
        <ul className="divide-y divide-slate-200 rounded-md bg-white ring-1 ring-slate-200">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0 flex-1 basis-64 text-sm">
                <p className="font-semibold">{p.title}</p>
                <p className="text-xs text-slate-500">
                  <span className={p.is_published ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>{p.is_published ? "Published" : "Draft"}</span>
                  {p.is_published && p.published_at ? ` ${formatDate(p.published_at)}` : ` · edited ${formatDate(p.updated_at)}`} · /blog/{p.slug}
                </p>
              </div>
              <SeoBadges row={p} />
              <div className="flex gap-3 text-sm font-semibold">
                {p.is_published && <a href={`/blog/${p.slug}`} target="_blank" className="text-brand-700 hover:underline">View</a>}
                <button type="button" onClick={() => open(p.id)} className="text-brand-700 hover:underline">Edit</button>
                <button type="button" onClick={() => remove(p)} className="text-red-700 hover:underline">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
