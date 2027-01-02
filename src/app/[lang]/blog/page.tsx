import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/i18n/client";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getBlogPosts } from "@/lib/data";
import { getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 12;

// Articles are in one language whatever the site language; the canonical is the English address.
export async function generateMetadata(): Promise<Metadata> {
  // Until the first post is published the page is empty: keep it out of Google.
  const empty = (await getBlogPosts()).length === 0;
  return {
    title: "Blog – industrial electronics & PCB repair",
    description: "Practical articles from PCBDukaan on industrial spares, VFD, SMPS and PLC boards, PCB repair and factory automation.",
    alternates: { canonical: "/blog" },
    ...(empty ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function BlogPage(props: PageProps<"/[lang]/blog">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-md bg-slate-100" />}><List searchParams={props.searchParams} /></Suspense>
    </div>
  );
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function List({ searchParams }: Pick<PageProps<"/[lang]/blog">, "searchParams">) {
  const [all, { t }, sp] = await Promise.all([getBlogPosts(), getT(), searchParams]);
  const tag = first(sp.tag).trim();
  const list = tag ? all.filter((p) => p.tags.some((x) => x.toLowerCase() === tag.toLowerCase())) : all;
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(first(sp.page))) || 1));
  const href = (n: number) => `/blog?${new URLSearchParams({ ...(tag ? { tag } : {}), page: String(n) })}`;
  return (
    <>
      <Breadcrumbs items={tag ? [{ label: t("nav.blog"), href: "/blog" }, { label: tag }] : [{ label: t("nav.blog") }]} />
      <h1 className="text-3xl font-extrabold">{tag ? `Articles about ${tag}` : "Blog"}</h1>
      <p className="mt-2 max-w-3xl text-slate-700">Practical articles on industrial spares, board repair and automation.</p>
      {list.length === 0 ? (
        <p className="mt-6 rounded-md bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">
          {tag ? <>No articles with this tag. <Link href="/blog" className="font-semibold text-brand-700 hover:underline">See all articles</Link>.</>
            : <>Articles are coming soon. Meanwhile, see our <Link href="/repair-guides" className="font-semibold text-brand-700 hover:underline">repair guides</Link>.</>}
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((p) => (
            <Link key={p.id} href={`/blog/${p.slug}`} className="flex flex-col overflow-hidden rounded-md bg-white ring-1 ring-slate-200 hover:ring-brand-600">
              {p.cover_image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.cover_image} alt={p.cover_alt ?? ""} loading="lazy" className="aspect-video w-full object-cover" />
              )}
              <div className="p-4">
                {p.published_at && <p className="text-xs text-slate-500">{formatDate(p.published_at)}</p>}
                <h2 className="mt-1 font-bold">{p.title}</h2>
                {(p.excerpt || p.seo_description) && <p className="mt-1 line-clamp-3 text-sm text-slate-600">{p.excerpt || p.seo_description}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={href(page - 1)} className="font-semibold text-brand-700 hover:underline">← Newer</Link> : <span />}
          <span className="text-slate-600">Page {page} of {pages}</span>
          {page < pages ? <Link href={href(page + 1)} className="font-semibold text-brand-700 hover:underline">Older →</Link> : <span />}
        </nav>
      )}
    </>
  );
}
