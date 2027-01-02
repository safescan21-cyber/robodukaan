import { Fragment } from "react";
import type { RichNode } from "@/lib/types";
import { safeHref, safeImage } from "@/lib/rich-text";

// Draws a blog article from the editor's JSON. Only the elements below can appear: no HTML from the database
// is ever put on the page, so an article can't carry scripts.
export function PostBody({ body }: { body: RichNode | null | undefined }) {
  return <div className="post-body">{children(body)}</div>;
}

const children = (n: RichNode | null | undefined) => n?.content?.map((c, i) => <Node key={i} node={c} />) ?? null;

function Node({ node }: { node: RichNode }): React.ReactNode {
  switch (node.type) {
    case "text": return <Text node={node} />;
    case "paragraph": return <p>{children(node)}</p>;
    case "heading": {
      // The page's only h1 is the title.
      const level = Number(node.attrs?.level);
      return level === 4 ? <h4>{children(node)}</h4> : level === 3 ? <h3>{children(node)}</h3> : <h2>{children(node)}</h2>;
    }
    case "bulletList": return <ul>{children(node)}</ul>;
    case "orderedList": return <ol start={Number(node.attrs?.start) || undefined}>{children(node)}</ol>;
    case "listItem": return <li>{children(node)}</li>;
    case "blockquote": return <blockquote>{children(node)}</blockquote>;
    case "codeBlock": return <pre><code>{children(node)}</code></pre>;
    case "horizontalRule": return <hr />;
    case "hardBreak": return <br />;
    case "image": {
      const src = safeImage(node.attrs?.src);
      // eslint-disable-next-line @next/next/no-img-element
      return src ? <img src={src} alt={String(node.attrs?.alt ?? "")} loading="lazy" /> : null;
    }
    default: return <Fragment>{children(node)}</Fragment>;
  }
}

function Text({ node }: { node: RichNode }) {
  let out: React.ReactNode = node.text ?? "";
  for (const m of node.marks ?? []) {
    if (m.type === "bold") out = <strong>{out}</strong>;
    else if (m.type === "italic") out = <em>{out}</em>;
    else if (m.type === "underline") out = <u>{out}</u>;
    else if (m.type === "strike") out = <s>{out}</s>;
    else if (m.type === "code") out = <code>{out}</code>;
    else if (m.type === "link") {
      const href = safeHref(m.attrs?.href);
      if (href) out = /^https?:/i.test(href) ? <a href={href} target="_blank" rel="noopener noreferrer">{out}</a> : <a href={href}>{out}</a>;
    }
  }
  return out;
}
