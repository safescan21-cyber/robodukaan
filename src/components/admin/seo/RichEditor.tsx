"use client";

import { useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { uploadImage } from "@/lib/admin";
import { safeHref } from "@/lib/rich-text";
import type { RichNode } from "@/lib/types";

// The article editor of Admin → SEO → Posts. Loaded only on that page (see PostForm).
export default function RichEditor({ initial, onChange }: { initial: RichNode; onChange: (body: RichNode) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },   // the title is the page's h1
        link: { openOnClick: false, isAllowedUri: (url) => !!safeHref(url) },
      }),
      Image,
    ],
    content: initial,
    editorProps: { attributes: { class: "post-body", "aria-label": "Article text", role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChange(editor.getJSON() as RichNode),
  });
  return (
    <div className="mt-1 rounded border border-slate-300 bg-white focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">
      {editor ? <Toolbar editor={editor} /> : <div className="h-11" />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const [message, setMessage] = useState<string | null>(null);
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"),
      h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"), ordered: e.isActive("orderedList"), quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"), link: e.isActive("link"), undo: e.can().undo(), redo: e.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  function link() {
    setMessage(null);
    const old = String(editor.getAttributes("link").href ?? "");
    const typed = window.prompt("Link address (https://… or a page here, like /pcb-repair). Empty = remove the link.", old);
    if (typed === null) return;
    const text = typed.trim();
    if (!text) return void run().extendMarkRange("link").unsetLink().run();
    const href = safeHref(/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#]|$)/i.test(text) ? `https://${text}` : text);
    if (!href) return setMessage("That is not a web address. Use https://… or a page on this site, like /pcb-repair.");
    if (editor.state.selection.empty && !editor.isActive("link")) run().insertContent({ type: "text", text: href, marks: [{ type: "link", attrs: { href } }] }).run();
    else run().extendMarkRange("link").setLink({ href }).run();
  }

  async function image(file: File | undefined) {
    if (!file) return;
    setMessage("Uploading the image…");
    try {
      const src = await uploadImage(file, "blog");
      const alt = window.prompt("Describe the image in a few words (for Google and for people who can't see it):", "") ?? "";
      run().setImage({ src, alt: alt.trim() }).run();
      setMessage(null);
    } catch (e) { setMessage(e instanceof Error ? e.message : String(e)); }
  }

  const button = (label: React.ReactNode, title: string, action: () => void, active = false, disabled = false) => (
    <button type="button" title={title} aria-label={title} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={action}
      className={`min-w-8 rounded px-2 py-1 text-sm disabled:opacity-40 ${active ? "bg-brand-600 text-white" : "hover:bg-slate-200"}`}>{label}</button>
  );
  return (
    <div className="sticky top-0 z-10 rounded-t border-b border-slate-200 bg-slate-50 p-1">
      <div role="toolbar" aria-label="Text formatting" className="flex flex-wrap gap-0.5">
        {button("Heading", "Heading", () => run().toggleHeading({ level: 2 }).run(), on.h2)}
        {button("Subheading", "Subheading", () => run().toggleHeading({ level: 3 }).run(), on.h3)}
        {button(<b>B</b>, "Bold", () => run().toggleBold().run(), on.bold)}
        {button(<i>I</i>, "Italic", () => run().toggleItalic().run(), on.italic)}
        {button(<u>U</u>, "Underline", () => run().toggleUnderline().run(), on.underline)}
        {button("• List", "Bulleted list", () => run().toggleBulletList().run(), on.bullet)}
        {button("1. List", "Numbered list", () => run().toggleOrderedList().run(), on.ordered)}
        {button("Quote", "Quote", () => run().toggleBlockquote().run(), on.quote)}
        {button("Code", "Code block", () => run().toggleCodeBlock().run(), on.code)}
        {button("Link", "Add or change a link", link, on.link)}
        <label title="Insert an image" className="cursor-pointer rounded px-2 py-1 text-sm focus-within:ring-2 focus-within:ring-brand-600 hover:bg-slate-200">Image
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { image(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {button("Line", "Dividing line", () => run().setHorizontalRule().run())}
        {button("↶", "Undo", () => run().undo().run(), false, !on.undo)}
        {button("↷", "Redo", () => run().redo().run(), false, !on.redo)}
      </div>
      {message && <p role="status" className="px-2 py-1 text-xs text-slate-700">{message}</p>}
    </div>
  );
}
