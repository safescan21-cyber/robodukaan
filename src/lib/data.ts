import { cacheLife, cacheTag } from "next/cache";
import { supabase } from "./supabase";
import { fetchAll } from "./fetch-all";
import type { Banner, BlogPost, BlogPostCard, CaseStudy, Category, PageSeoRow, Product } from "./types";

// Server-side catalog reads, cached for a minute and refreshed immediately
// when an admin saves something (see app/api/revalidate/route.ts).

const PRODUCT_FIELDS = "*, category:categories(*)";
const CARD_FIELDS =
  "id, slug, sku, name, brand, category_id, short_description, price, mrp, price_tiers, stock, image_url, images, rating_avg, rating_count, sold_count, is_featured, is_active, created_at, category:categories(slug, name, icon)";

function normalize(rows: unknown[] | null): Product[] {
  return ((rows ?? []) as Product[]).map((p) => ({
    ...p,
    price: Number(p.price),
    mrp: p.mrp == null ? null : Number(p.mrp),
    rating_avg: Number(p.rating_avg ?? 0),
    images: p.images ?? [],
    videos: p.videos ?? [],
    specs: p.specs ?? {},
    faqs: p.faqs ?? [],
    documents: p.documents ?? [],
  }));
}

function logError(where: string, error: { message: string } | null) {
  if (error) console.error(`[supabase] ${where}: ${error.message}`);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, icon, image_url, sort_order")
    .order("sort_order");
  logError("getCategories", error);
  return data ?? [];
}

// Categories that have at least one product on sale – used for menus, the home page, the shop filter
// and the sitemap, so visitors never land on an empty "No products found" category.
// The category pages themselves still work (getCategory uses the full list).
export async function getShopCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const categories = await getCategories();
  // One tiny query per category ("is there at least one?") – correct however many products there are.
  const checks = await Promise.all(
    categories.map((c) => supabase.from("products").select("id").eq("category_id", c.id).eq("is_active", true).limit(1)),
  );
  if (checks.some((r) => r.error)) {
    logError("getShopCategories", checks.find((r) => r.error)!.error);
    return categories; // can't tell which are empty – show all rather than none
  }
  return categories.filter((_, i) => (checks[i].data ?? []).length > 0);
}

export async function getCategory(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getBanners(): Promise<Banner[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase.from("banners").select("*").eq("is_active", true).order("sort_order");
  logError("getBanners", error);
  return (data ?? []) as Banner[];
}

export type ProductSort = "popular" | "best-selling" | "rating" | "price-asc" | "price-desc" | "newest";

export type ProductQuery = {
  q?: string;
  category?: string;
  sort?: ProductSort;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  newArrival?: boolean;
  brand?: string;
  page?: number;
  pageSize?: number;
};

export async function getProducts(query: ProductQuery = {}): Promise<{ products: Product[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const pageSize = Math.min(query.pageSize ?? 24, 60);
  const page = Math.max(1, query.page ?? 1);
  let categoryId: number | undefined;
  if (query.category) {
    const category = await getCategory(query.category);
    if (!category) return { products: [], total: 0 };
    categoryId = category.id;
  }
  const q = query.q?.trim().replace(/[%,()*\\]/g, " ").slice(0, 60);
  const from = (page - 1) * pageSize;
  // level 3 = also search the focus keyword (update 042); level 2 = the SEO search keywords (update 041); level 1 = use equivalents (009) and
  // is_new_arrival (010); level 0 = the original columns only. If the database doesn't have a column yet,
  // the query is repeated one level down so the shop keeps working.
  const run = (level: 0 | 1 | 2 | 3, newArrivalFilter = true) => {
    const full = level >= 1;
    const withEquivalents = full;
    let request = supabase.from("products").select(full ? `${CARD_FIELDS}, is_new_arrival` : CARD_FIELDS, { count: "exact" }).eq("is_active", true);

    if (categoryId) request = request.eq("category_id", categoryId);

    if (q) {
      request = request.or(
        // equivalents: part numbers of other brands this product replaces (Omron, Siemens …)
        // search_keywords: extra words saved in Admin → Products → SEO (other names, spellings, uses)
        `name.ilike.%${q}%,brand.ilike.%${q}%,short_description.ilike.%${q}%,sku.ilike.%${q}%${withEquivalents ? `,equivalents.ilike.%${q}%` : ""}${level >= 2 ? `,search_keywords.ilike.%${q}%` : ""}${level >= 3 ? `,focus_keyword.ilike.%${q}%` : ""}`,
      );
    }
    if (query.minPrice != null) request = request.gte("price", query.minPrice);
    if (query.maxPrice != null) request = request.lte("price", query.maxPrice);
    if (query.inStock) request = request.gt("stock", 0);
    if (query.featured) request = request.eq("is_featured", true);
    if (query.brand) request = request.eq("brand", query.brand);
    if (query.newArrival && full && newArrivalFilter) request = request.eq("is_new_arrival", true);

    switch (query.newArrival ? "newest" : query.sort) {
      case "price-asc":
        request = request.order("price", { ascending: true });
        break;
      case "price-desc":
        request = request.order("price", { ascending: false });
        break;
      case "newest":
        request = request.order("created_at", { ascending: false });
        break;
      case "best-selling":
        request = request.order("sold_count", { ascending: false }).order("name");
        break;
      case "rating":
        request = request.order("rating_avg", { ascending: false }).order("rating_count", { ascending: false });
        break;
      default:
        request = request.order("is_featured", { ascending: false }).order("sold_count", { ascending: false }).order("name");
    }

    return request.range(from, from + pageSize - 1);
  };
  // The keywords column only matters when searching, so other lists start at level 1.
  let level: 0 | 1 | 2 | 3 = q ? 3 : 1;
  let { data, error, count } = await run(level);
  if (error && level === 3) ({ data, error, count } = await run((level = 2)));
  if (error && level === 2) ({ data, error, count } = await run((level = 1)));
  if (error) ({ data, error, count } = await run((level = 0)));
  // "New arrivals" with nothing ticked yet: show the newest products instead of an empty page.
  if (!error && query.newArrival && count === 0) ({ data, error, count } = await run(level, false));
  logError("getProducts", error);
  return { products: normalize(data), total: count ?? 0 };
}

export async function getProductRow(sort: ProductSort, opts: { category?: string; featured?: boolean; newArrival?: boolean; limit?: number } = {}) {
  const { products } = await getProducts({ sort, category: opts.category, featured: opts.featured, newArrival: opts.newArrival, pageSize: opts.limit ?? 10 });
  return products;
}

export async function getProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_FIELDS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  logError("getProduct", error);
  return data ? normalize([data])[0] : null;
}

export async function getRelatedProducts(product: Product, limit = 5): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase
    .from("products")
    .select(CARD_FIELDS)
    .eq("category_id", product.category_id)
    .eq("is_active", true)
    .neq("id", product.id)
    .order("sold_count", { ascending: false })
    .limit(limit);
  logError("getRelatedProducts", error);
  return normalize(data);
}

// "Customers also bought": products most often ordered together with this one (update 027).
export async function getAlsoBought(productId: string, limit = 6): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  const { data: ids, error } = await supabase.rpc("also_bought", { p_product_id: productId, p_limit: limit });
  if (error || !ids?.length) return [];
  const order = (ids as { product_id: string }[]).map((r) => r.product_id);
  const { data } = await supabase.from("products").select(CARD_FIELDS).in("id", order).eq("is_active", true);
  return normalize(data).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

// The PCB repair course page details (Admin → Repair course), merged over the defaults.
export async function getCourse(): Promise<import("./course").CourseInfo> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { mergeCourse } = await import("./course");
  const { data } = await supabase.from("site_content").select("value").eq("key", "course").maybeSingle();
  return mergeCourse((data?.value as Partial<import("./course").CourseInfo>) ?? null);
}

export async function getRepairExtras(): Promise<import("./repair-extras").RepairExtras> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { mergeExtras } = await import("./repair-extras");
  const { data } = await supabase.from("site_content").select("value").eq("key", "repair_terms").maybeSingle();
  return mergeExtras((data?.value as Partial<import("./repair-extras").RepairExtras>) ?? null);
}

export async function getSeoSettings(): Promise<import("./seo-settings").SeoSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { cleanSeo } = await import("./seo-settings");
  const { data } = await supabase.from("site_content").select("value").eq("key", "seo").maybeSingle();
  return cleanSeo(data?.value ?? null);
}

export async function getBusinessLinks(): Promise<import("./business-links").BusinessLinks> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { cleanBusinessLinks } = await import("./business-links");
  const { data } = await supabase.from("site_content").select("value").eq("key", "business_links").maybeSingle();
  return cleanBusinessLinks(data?.value ?? null);
}

export async function getAuthor(): Promise<import("./expert").AuthorInfo | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { cleanAuthor } = await import("./expert");
  const { data } = await supabase.from("site_content").select("value").eq("key", "author").maybeSingle();
  return cleanAuthor(data?.value ?? null);
}

export async function getWorkshopNote(path: string): Promise<import("./expert").WorkshopNote | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { cleanNote, noteKey, notePathOk } = await import("./expert");
  if (!notePathOk(path)) return null;
  const { data } = await supabase.from("site_content").select("value").eq("key", noteKey(path)).maybeSingle();
  return cleanNote(data?.value ?? null);
}

// Company details for quotations and invoices (Admin → Company details).
export async function getCompany(): Promise<import("./company").Company> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { cleanCompany } = await import("./company");
  const { data } = await supabase.from("site_content").select("value").eq("key", "company").maybeSingle();
  return cleanCompany(data?.value ?? {});
}

// CNC comparison switches from Admin → CNC comparison: whole section on/off, hidden machines, hidden photos.
export type CncSettings = { enabled: boolean; hidden: string[]; hiddenPhotos: string[] };
export async function getCncSettings(): Promise<CncSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data } = await supabase.from("site_content").select("value").eq("key", "cnc_settings").maybeSingle();
  const v = (data?.value ?? {}) as Partial<CncSettings>;
  const list = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === "string").slice(0, 1000) : []);
  return { enabled: v.enabled !== false, hidden: list(v.hidden), hiddenPhotos: list(v.hiddenPhotos) };
}

// Machine photos: free-licence photos (cnc-photos-free.ts) + uploads in Admin → CNC photos (uploads win).
export async function getCncPhotos(): Promise<Record<string, import("@/components/MachineArt").MachinePhoto>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data } = await supabase.from("site_content").select("value").eq("key", "cnc_photos").maybeSingle();
  const v = (data?.value ?? {}) as Record<string, { url?: unknown; credit?: unknown }>;
  const [{ FREE_CNC_PHOTOS }, settings] = await Promise.all([import("./cnc-photos-free"), getCncSettings()]);
  const out: Record<string, import("@/components/MachineArt").MachinePhoto> = { ...FREE_CNC_PHOTOS };
  for (const [k, x] of Object.entries(v)) {
    if (x && typeof x.url === "string" && /^https:\/\//.test(x.url)) out[k] = { url: x.url, credit: typeof x.credit === "string" ? x.credit.slice(0, 80) : undefined };
  }
  for (const slug of settings.hiddenPhotos) delete out[slug];
  return out;
}

export async function getOpenJobs(): Promise<import("./types").Job[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase.from("jobs").select("*").eq("is_open", true).order("created_at", { ascending: false });
  logError("getOpenJobs", error);
  return data ?? [];
}

export async function getJob(slug: string): Promise<import("./types").Job | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase.from("jobs").select("*").eq("slug", slug).eq("is_open", true).maybeSingle();
  logError("getJob", error);
  return data ?? null;
}

// Every active product (slug, name, category) for the sitemaps.
type ProductLink = { slug: string; name: string; category_id: number; created_at: string; updated_at: string | null };
export async function getAllProductLinks(): Promise<ProductLink[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await fetchAll<ProductLink>((from, to) =>
    supabase
      .from("products")
      .select("slug, name, category_id, created_at, updated_at")
      .eq("is_active", true)
      .order("name")
      .order("id")
      .range(from, to),
  );
  logError("getAllProductLinks", error);
  return data;
}

// Brands for the shop filter (optionally within one category), most products first.
export async function getBrands(categorySlug?: string): Promise<{ name: string; count: number }[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  let categoryId: number | undefined;
  if (categorySlug) {
    const category = await getCategory(categorySlug);
    if (!category) return [];
    categoryId = category.id;
  }
  const { data, error } = await fetchAll<{ brand: string | null; category_id: number }>((from, to) => {
    let request = supabase.from("products").select("brand, category_id").eq("is_active", true).not("brand", "is", null);
    if (categoryId) request = request.eq("category_id", categoryId);
    return request.order("id").range(from, to);
  });
  logError("getBrands", error);
  const counts = new Map<string, number>();
  for (const row of data ?? []) {
    const name = String(row.brand ?? "").trim();
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// Repair case studies written by the admin (database update 018). Empty until the table exists.
export async function getCaseStudies(serviceSlug?: string): Promise<CaseStudy[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  let request = supabase.from("case_studies").select("*").eq("is_published", true).order("published_at", { ascending: false }).limit(100);
  if (serviceSlug) request = request.eq("service_slug", serviceSlug);
  const { data, error } = await request;
  if (error && !/case_studies/.test(error.message)) logError("getCaseStudies", error);
  return (data as CaseStudy[]) ?? [];
}

// True when at least one case study is published – links to /repair-case-studies are hidden until then.
export async function hasCaseStudies(): Promise<boolean> {
  return (await getCaseStudies()).length > 0;
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase.from("case_studies").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error && !/case_studies/.test(error.message)) logError("getCaseStudy", error);
  return (data as CaseStudy) ?? null;
}

// Google titles, descriptions and keywords saved in Admin → SEO → Pages, by page path (database update 042).
// Empty until the table exists, so every page keeps its built-in text.
export async function getPageSeoRows(): Promise<Record<string, PageSeoRow>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await fetchAll<PageSeoRow>((from, to) => supabase.from("page_seo").select("*").order("path").range(from, to));
  if (error && !/page_seo/.test(error.message)) logError("getPageSeoRows", error);
  return Object.fromEntries(data.map((r) => [r.path, r]));
}

// Published blog posts, newest first, without their text (database update 042). Empty until the table exists.
export async function getBlogPosts(): Promise<BlogPostCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await fetchAll<BlogPostCard>((from, to) =>
    supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, cover_image, cover_alt, tags, seo_title, seo_description, search_keywords, focus_keyword, is_published, published_at, created_at, updated_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .order("id")
      .range(from, to),
  );
  if (error && !/blog_posts/.test(error.message)) logError("getBlogPosts", error);
  return data;
}

// True when at least one post is published – links to /blog are hidden until then.
export async function hasBlogPosts(): Promise<boolean> {
  return (await getBlogPosts()).length > 0;
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const { data, error } = await supabase.from("blog_posts").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error && !/blog_posts/.test(error.message)) logError("getBlogPost", error);
  return (data as BlogPost) ?? null;
}
