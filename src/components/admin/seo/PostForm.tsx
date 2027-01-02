"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase-browser";
import { adminField, revalidateCatalog, uploadImage } from "@/lib/admin";
import { slugify } from "@/lib/format";
import { PostBody } from "@/components/PostBody";
import { clipText, hasContent, plainText } from "@/lib/rich-text";
import { cleanSeoFields } from "@/lib/product-seo";
import type { BlogPost, RichNode } from "@/lib/types";
import { NOT_SAVED, SeoInputs, dbMessage, toDraft } from "./SeoEditor";

const RichEditor = dynamic(() => import("./RichEditor"), { ssr: false, loading: () => <div className="mt-1 h-80 animate-pulse rounded bg-slate-100" /> });

const EMPTY: RichNode = { type: "doc", content: [] };
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Write or edit one blog post. Save draft keeps it private; Publish puts it on /blog and in the sitemap.
export function PostForm({ post, onSaved, onClose }: { post: BlogPost | null; onSaved: (message: string) => void; onClose: () => void }) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTyped, setSlugTyped] = useState(!!post);
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [tags, setTags] = useState(post?.tags.join(", ") ?? "");
  const [cover, setCover] = useState(post?.cover_image ?? "");
  const [coverAlt, setCoverAlt] = useState(post?.cover_alt ?? "");
  const [body, setBody] = useState<RichNode>(post?.body ?? EMPTY);
  const [seo, setSeo] = useState(() => toDraft(post));
  const [preview, setPreview] = useState(false);
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState<string | null>(null);

  const edit = <T,>(set: (v: T) => void) => (v: T) => { set(v); setChanged(true); };

  // Closing the tab with unsaved writing asks first.
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const finalSlug = slugTyped ? slug.trim() : slugify(title).replace(/-+$/, "");

  async function save(publish: boolean) {
    setError(null);
    const name = title.replace(/\s+/g, " ").trim();
    if (name.length < 3) return setError("Write a title first (at least 3 letters).");
    if (finalSlug.length < 3 || finalSlug.length > 80 || !SLUG.test(finalSlug)) return setError("The web address needs 3–80 characters: small English letters, numbers and single hyphens, like vfd-overcurrent-fault.");
    if (publish && !hasContent(body)) return setError("The article is empty. Write something before publishing, or save it as a draft.");
    const tagList = tags.split(",").map((x) => x.replace(/\s+/g, " ").trim().slice(0, 40)).filter(Boolean)
      .filter((x, i, all) => all.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
    if (tagList.length > 10) return setError("Up to 10 tags, please.");
    const fields = cleanSeoFields(seo);
    if ("error" in fields) return setError(fields.error);
    const now = new Date().toISOString();
    const values = {
      title: name, slug: finalSlug, excerpt: excerpt.trim() || null, tags: tagList,
      cover_image: cover || null, cover_alt: coverAlt.trim() || null, body, ...fields.values,
      is_published: publish,
      // The first publishing date stays when a post is edited, or taken down and published again.
      published_at: post?.published_at ?? (publish ? now : null),
      updated_at: now,
    };
    setBusy("Saving…");
    const table = getSupabase().from("blog_posts");
    const { data, error } = await (post ? table.update(values).eq("id", post.id) : table.insert(values)).select("id");
    if (error || !data?.length) {
      setBusy("");
      return setError(!error ? NOT_SAVED : /duplicate key/.test(error.message) ? "Another post already uses this web address. Change it and save again." : dbMessage(error.message));
    }
    // Refresh the site; search engines are told about the new, changed or removed addresses.
    const paths = new Set<string>();
    if (publish) paths.add(`/blog/${finalSlug}`);
    if (post?.is_published) paths.add(`/blog/${post.slug}`);
    if (paths.size) paths.add("/blog");
    await revalidateCatalog([...paths]);
    setBusy(""); setChanged(false);
    onSaved(publish ? (post?.is_published ? "Changes published." : "Published. It is on /blog now; the sitemap follows within about an hour.") : post?.is_published ? "Taken off the website and kept as a draft." : "Draft saved.");
  }

  async function pickCover(file: File | undefined) {
    if (!file) return;
    setBusy("Uploading the image…"); setError(null);
    try { edit(setCover)(await uploadImage(file, "blog")); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    setBusy("");
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(!!post?.is_published); }} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{post ? "Edit post" : "New post"}</h2>
        <button type="button" onClick={() => { if (!changed || window.confirm("Leave without saving? Your changes will be lost.")) onClose(); }} className="text-sm text-brand-700 hover:underline">← All posts</button>
      </div>

      <section className="space-y-4 rounded-md bg-white p-5 ring-1 ring-slate-200">
        <label className="block text-sm font-medium">Title
          <input value={title} onChange={(e) => edit(setTitle)(e.target.value)} maxLength={160} required className={adminField} />
        </label>
        <label className="block text-sm font-medium">Web address (slug)
          <span className="mt-1 flex items-center rounded border border-slate-300 bg-white text-sm focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
            <span className="ps-3 text-slate-500">pcbdukaan.com/blog/</span>
            <input value={slugTyped ? slug : finalSlug} onChange={(e) => { setSlugTyped(true); edit(setSlug)(e.target.value.toLowerCase().replace(/[\s_]+/g, "-")); }} maxLength={80} spellCheck={false} className="min-w-0 flex-1 bg-transparent py-2 pe-3 outline-none" />
          </span>
          {post?.is_published && finalSlug !== post.slug && <span className="mt-1 block text-xs font-normal text-amber-700">This post is already published. Links to the old address will stop working.</span>}
        </label>
        <label className="block text-sm font-medium">Summary <span className="font-normal text-slate-500">(shown in the list and under the title)</span>
          <textarea value={excerpt} onChange={(e) => edit(setExcerpt)(e.target.value)} maxLength={300} rows={2} className={adminField} />
        </label>
        <label className="block text-sm font-medium">Tags <span className="font-normal text-slate-500">(comma separated, up to 10)</span>
          <input value={tags} onChange={(e) => edit(setTags)(e.target.value)} placeholder="VFD repair, SMPS" className={adminField} />
        </label>
        <div>
          <p className="text-sm font-medium">Cover image</p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            {cover && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover} alt="" className="h-28 w-48 rounded object-cover ring-1 ring-slate-200" />
            )}
            <label className="cursor-pointer rounded-md px-3 py-2 text-sm font-semibold ring-1 ring-slate-300 focus-within:ring-2 focus-within:ring-brand-600 hover:ring-brand-600">{cover ? "Change" : "Choose image"}
              <input type="file" accept="image/*" className="sr-only" disabled={!!busy} onChange={(e) => { pickCover(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {cover && <button type="button" onClick={() => edit(setCover)("")} className="px-2 py-2 text-sm font-semibold text-red-700 hover:underline">Remove</button>}
            {cover && <label className="min-w-56 flex-1 text-sm font-medium">What the image shows<input value={coverAlt} onChange={(e) => edit(setCoverAlt)(e.target.value)} maxLength={200} className={adminField} /></label>}
          </div>
        </div>
      </section>

      <section className="rounded-md bg-white p-5 ring-1 ring-slate-200">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">Article</h3>
          <button type="button" onClick={() => setPreview(!preview)} className="text-sm font-semibold text-brand-700 hover:underline">{preview ? "Back to writing" : "Preview"}</button>
        </div>
        {/* Hidden, not removed, while previewing: the editor keeps its undo history. */}
        <div hidden={preview}><RichEditor initial={post?.body ?? EMPTY} onChange={edit(setBody)} /></div>
        {preview && (
          <div className="mt-3 border-t border-slate-200 pt-4">
            <p className="text-3xl font-extrabold">{title || "Title"}</p>
            {excerpt && <p className="mt-3 text-lg text-slate-600">{excerpt}</p>}
            <div className="mt-5"><PostBody body={body} /></div>
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-md bg-white p-5 ring-1 ring-slate-200">
        <h3 className="font-bold">SEO</h3>
        <SeoInputs draft={seo} onChange={edit(setSeo)} path={`/blog/${finalSlug || "…"}`}
          usualTitle={`${title.trim() || "Title"} | PCBDukaan`} usualDescription={clipText(excerpt || plainText(body), 155) || "The summary, or the first lines of the article."} />
      </section>

      {error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={!!busy} onClick={() => save(true)} className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{post?.is_published ? "Save changes" : "Publish"}</button>
        <button type="button" disabled={!!busy} onClick={() => save(false)} className="rounded-md bg-white px-4 py-2 text-sm font-semibold ring-1 ring-slate-300 hover:ring-brand-600 disabled:opacity-60">{post?.is_published ? "Unpublish" : "Save draft"}</button>
        {busy && <span role="status" className="text-sm text-slate-600">{busy}</span>}
      </div>
    </form>
  );
}
