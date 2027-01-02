import { getBlogPosts, getCategories, getProducts } from "@/lib/data";
import { productImage } from "@/lib/format";
import { allKeywords, matchesKeywords } from "@/lib/product-seo";
import { getPagesWithKeywords } from "@/lib/seo-pages";

// Search suggestions for the header search box: a few matching products and categories, plus pages and blog
// posts whose keywords (Admin → SEO) or title match.
// Uses the same cached product search as the shop, so it's quick and light on the database.
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim().slice(0, 60) ?? "";
  if (q.length < 2) return Response.json({ total: 0, products: [], categories: [], pages: [] });
  const [{ products, total }, categories, keywordPages, posts] = await Promise.all([getProducts({ q, pageSize: 6 }), getCategories(), getPagesWithKeywords(), getBlogPosts()]);
  const lower = q.toLowerCase();
  const hits = keywordPages.filter((p) => matchesKeywords(q, p.keywords));
  const hitPaths = new Set(hits.map((p) => p.path));
  const pages = [
    ...hits.filter((p) => !p.path.startsWith("/category/")).map((p) => ({ name: p.label, href: p.path })),
    ...posts.filter((p) => p.title.toLowerCase().includes(lower) || matchesKeywords(q, [...allKeywords(p), ...p.tags])).map((p) => ({ name: p.title, href: `/blog/${p.slug}` })),
  ].slice(0, 4);
  return Response.json(
    {
      total,
      products: products.map((p) => ({ name: p.name, slug: p.slug, sku: p.sku, price: p.price, image: productImage(p), icon: p.category?.icon ?? "chip" })),
      categories: categories.filter((c) => c.name.toLowerCase().includes(lower) || hitPaths.has(`/category/${c.slug}`)).slice(0, 3).map((c) => ({ name: c.name, slug: c.slug })),
      pages,
    },
    { headers: { "Cache-Control": "public, max-age=60" } },
  );
}
