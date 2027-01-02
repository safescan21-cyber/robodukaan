import type { RichNode } from "./types";

// Helpers for the blog editor's JSON (Admin → SEO → Posts). Pure functions, used by the website and the admin.

const BLOCKS = new Set(["paragraph", "heading", "listItem", "blockquote", "codeBlock", "horizontalRule"]);

// The words of an article, without formatting.
export function plainText(node: RichNode | null | undefined): string {
  let out = "";
  const walk = (n: RichNode) => {
    if (n.type === "text") out += n.text ?? "";
    else if (n.type === "hardBreak") out += " ";
    n.content?.forEach(walk);
    if (n.type && BLOCKS.has(n.type)) out += " ";
  };
  if (node) walk(node);
  return out.replace(/\s+/g, " ").trim();
}

export function hasContent(node: RichNode | null | undefined): boolean {
  if (!node) return false;
  return node.type === "image" || !!node.text?.trim() || !!node.content?.some(hasContent);
}

// Links an article may contain: this site's pages, websites, email and phone. Anything else (javascript: …) is dropped.
export function safeHref(raw: unknown): string | null {
  const s = String(raw ?? "").trim();
  if (/^\/(?![/\\])/.test(s) || /^#[\w-]+$/.test(s)) return s;
  return /^(https?:\/\/|mailto:|tel:)[^\s]+$/i.test(s) ? s : null;
}

export function safeImage(raw: unknown): string | null {
  const s = String(raw ?? "").trim();
  return /^https?:\/\/[^\s]+$/i.test(s) ? s : null;
}

// Cut at a word, for descriptions.
export function clipText(s: string, max: number): string {
  const text = s.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
}

// What Google and link previews get for a post: the SEO description, else the summary, else the first lines.
export function postDescription(p: { seo_description?: string | null; excerpt?: string | null; body?: RichNode | null }): string {
  return p.seo_description?.trim() || clipText(p.excerpt?.trim() || plainText(p.body), 155);
}
