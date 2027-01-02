import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/i18n/client";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { PostBody } from "@/components/PostBody";
import { ShareButtons } from "@/components/ShareButtons";
import { getBlogPost, getBlogPosts } from "@/lib/data";
import { getT } from "@/i18n/server";
import { formatDate } from "@/lib/format";
import { postDescription } from "@/lib/rich-text";
import { allKeywords } from "@/lib/product-seo";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";

export async function generateMetadata(props: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getBlogPost(slug);
  if (!post) return { title: "Not found", robots: { index: false } };
  const description = postDescription(post) || undefined;
  const keywords = allKeywords(post);
  const path = `/blog/${post.slug}`;
  return {
    title: post.seo_title ? { absolute: post.seo_title } : post.title,
    description,
    ...(keywords.length ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: "article", siteName: "PCBDukaan", title: post.seo_title || post.title, description, url: path,
      images: [post.cover_image ? { url: post.cover_image, alt: post.cover_alt ?? post.title } : { url: "/og.png", width: 1200, height: 630 }],
      publishedTime: post.published_at ?? undefined, modifiedTime: post.updated_at, tags: post.tags,
    },
  };
}

export default function BlogPostPage(props: PageProps<"/[lang]/blog/[slug]">) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-md bg-slate-100" />}><Article params={props.params} /></Suspense>
    </div>
  );
}

async function Article({ params }: Pick<PageProps<"/[lang]/blog/[slug]">, "params">) {
  const { slug } = await params;
  const [post, all, { t }] = await Promise.all([getBlogPost(slug), getBlogPosts(), getT()]);
  if (!post) notFound();
  const url = `${SITE}/blog/${post.slug}`;
  const keywords = allKeywords(post);
  // More to read: posts sharing a tag first, then the newest.
  const shared = (tags: string[]) => tags.filter((x) => post.tags.includes(x)).length;
  const more = all.filter((p) => p.id !== post.id).sort((a, b) => shared(b.tags) - shared(a.tags)).slice(0, 3);
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Article",
        headline: post.title, description: postDescription(post) || undefined,
        image: [post.cover_image ?? `${SITE}/og.png`],
        datePublished: post.published_at ?? post.created_at, dateModified: post.updated_at,
        ...(keywords.length || post.tags.length ? { keywords: [...new Set([...keywords, ...post.tags])].join(", ") } : {}),
        author: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "PCBDukaan", url: SITE },
        publisher: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "PCBDukaan", logo: { "@type": "ImageObject", url: `${SITE}/logo-512.png` } },
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
      }} />
      <Breadcrumbs items={[{ label: t("nav.blog"), href: "/blog" }, { label: post.title }]} />
      <article className="rounded-md bg-white p-5 ring-1 ring-slate-200 sm:p-8">
        {post.published_at && <p className="text-sm text-slate-500"><time dateTime={post.published_at}>{formatDate(post.published_at)}</time></p>}
        <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-4xl">{post.title}</h1>
        {post.excerpt && <p className="mt-3 text-lg text-slate-600">{post.excerpt}</p>}
        {post.cover_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover_image} alt={post.cover_alt ?? ""} fetchPriority="high" className="mt-5 max-h-[28rem] w-full rounded-md object-cover" />
        )}
        <div className="mt-6 text-slate-800"><PostBody body={post.body} /></div>
        {post.tags.length > 0 && (
          <p className="mt-8 flex flex-wrap gap-2 text-sm">
            {post.tags.map((x) => <Link key={x} href={`/blog?tag=${encodeURIComponent(x)}`} className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200">{x}</Link>)}
          </p>
        )}
        <div className="mt-6 border-t border-slate-100 pt-4"><ShareButtons name={post.title} path={`/blog/${post.slug}`} /></div>
      </article>
      {more.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold">More articles</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {more.map((p) => <li key={p.id}><Link href={`/blog/${p.slug}`} className="font-semibold text-brand-700 hover:underline">{p.title}</Link></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
