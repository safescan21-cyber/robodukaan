"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase-browser";
import { DOC_ACCEPT, uploadDocument, adminButton, adminField, revalidateCatalog, uploadImage, uploadVideo } from "@/lib/admin";
import { slugify } from "@/lib/format";
import { parseTiers, tiersText, type PriceTier } from "@/lib/pricing";
import { normalizeKeywords, SEARCH_KEYWORDS_MAX, SEO_DESCRIPTION_LIMIT, SEO_DESCRIPTION_MAX, SEO_TITLE_LIMIT, SEO_TITLE_MAX, seoTitlePreview } from "@/lib/product-seo";
import type { Category, Faq, Product, ProductDocument } from "@/lib/types";

type Row = { k: string; v: string };

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [images, setImages] = useState<string[]>(product ? [...product.images, ...(product.image_url && !product.images.includes(product.image_url) ? [product.image_url] : [])] : []);
  const [videos, setVideos] = useState<string[]>(product?.videos ?? []);
  const [videoUploading, setVideoUploading] = useState(false);
  const [specs, setSpecs] = useState<Row[]>(Object.entries(product?.specs ?? {}).map(([k, v]) => ({ k, v: String(v) })));
  const [faqs, setFaqs] = useState<Faq[]>(product?.faqs ?? []);
  const [docs, setDocs] = useState<ProductDocument[]>(product?.documents ?? []);
  const [uploading, setUploading] = useState(false);
  const [docUploading, setDocUploading] = useState<string | null>(null);
  const [seoTitle, setSeoTitle] = useState(product?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(product?.seo_description ?? "");
  const [searchKeywords, setSearchKeywords] = useState(product?.search_keywords ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSupabase().from("categories").select("*").order("sort_order").then(({ data }) => setCategories((data as Category[]) ?? []));
  }, []);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_IMAGES - images.length;
    if (room <= 0) { setError(`A product can have up to ${MAX_IMAGES} photos. Remove one to add another.`); return; }
    const picked = Array.from(files).slice(0, room);
    setUploading(true);
    setError(files.length > room ? `Only ${room} more photo${room === 1 ? "" : "s"} added – a product can have up to ${MAX_IMAGES}.` : null);
    try {
      const urls: string[] = [];
      for (const f of picked) urls.push(await uploadImage(f));
      setImages((cur) => [...cur, ...urls].slice(0, MAX_IMAGES));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
    setUploading(false);
  }

  async function onVideos(files: FileList | null) {
    if (!files?.length) return;
    setVideoUploading(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await uploadVideo(f, "product-videos"));
      setVideos((cur) => [...cur, ...urls]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
    setVideoUploading(false);
  }

  // Technical data: upload datasheets/manuals/drawings; each becomes a download on the product page.
  async function addDocs(list: FileList | null) {
    if (!list?.length) return;
    setError(null);
    for (const file of Array.from(list)) {
      setDocUploading(file.name);
      try {
        const doc = await uploadDocument(file);
        setDocs((s) => [...s, doc]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
        break;
      }
    }
    setDocUploading(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const num = (k: string) => (String(f.get(k) ?? "").trim() === "" ? null : Number(f.get(k)));
    const price = num("price") ?? 0;
    const mrp = num("mrp");
    if (mrp != null && mrp < price) return setError("MRP can't be lower than the selling price.");
    // Bulk price breaks: only sent when used, so saving still works before migration 023.
    const tiersRaw = String(f.get("price_tiers") ?? "").trim();
    const parsed = tiersRaw ? parseTiers(tiersRaw) : [];
    if (typeof parsed === "string") return setError(`Bulk price breaks: ${parsed}`);
    if (parsed.some((tier) => tier.min_qty < 2 || tier.price >= price)) return setError("Bulk price breaks: quantity must be 2 or more and each price lower than the normal price.");
    if (parsed.length > 5) return setError("Bulk price breaks: up to 5.");
    const tiersPatch: { price_tiers?: PriceTier[] } = parsed.length || product?.price_tiers?.length ? { price_tiers: [...parsed].sort((a, b) => a.min_qty - b.min_qty) } : {};
    const values = {
      name: name.trim(),
      slug: slugify(slug || name),
      sku: String(f.get("sku")).trim().toUpperCase(),
      brand: String(f.get("brand")).trim() || null,
      category_id: Number(f.get("category_id")),
      short_description: String(f.get("short_description")).trim() || null,
      description: String(f.get("description")).trim() || null,
      price,
      mrp,
      stock: num("stock") ?? 0,
      warranty_months: num("warranty_months") ?? 0,
      hsn_code: String(f.get("hsn_code") ?? "").trim() || null,
      ...tiersPatch,
      ...originPatch(String(f.get("manufacturer") ?? "").trim(), String(f.get("country_of_origin") ?? "").trim(), product),
      ...bisPatch(String(f.get("bis_number") ?? "").trim().toUpperCase(), product?.bis_number),
      // Only sent when used, so saving still works before migration 009 adds the column.
      ...equivalentsPatch(String(f.get("equivalents") ?? "").trim(), product?.equivalents),
      // SEO words (migration 041): only sent when used, so saving still works before the update.
      ...seoPatch(seoTitle, seoDescription, searchKeywords, product),
      ...leadPatch(num("lead_days_min"), num("lead_days_max"), product),
      ready_to_dispatch: f.get("ready_to_dispatch") === "on",
      is_featured: f.get("is_featured") === "on",
      ...newArrivalPatch(f.get("is_new_arrival") === "on", product?.is_new_arrival),
      ...exchangePatch(f.get("exchange_available") === "on", num("exchange_price"), product),
      is_active: f.get("is_active") === "on",
      images,
      videos,
      image_url: images[0] ?? null,
      specs: Object.fromEntries(specs.filter((r) => r.k.trim() && r.v.trim()).map((r) => [r.k.trim(), r.v.trim()])),
      faqs: faqs.filter((x) => x.q.trim() && x.a.trim()),
      documents: docs.filter((d) => d.name.trim() && /^https?:\/\//.test(d.url.trim())),
      updated_at: new Date().toISOString(),
    };
    setSaving(true);
    setError(null);
    const supabase = getSupabase();
    const { error } = product
      ? await supabase.from("products").update(values).eq("id", product.id)
      : await supabase.from("products").insert(values);
    setSaving(false);
    if (error) {
      setError(error.message.includes("duplicate key") ? "Another product already uses this SKU or URL slug." : error.message);
      return;
    }
    // Refresh the shop and tell search engines about the product page (and its category).
    const categorySlug = categories.find((c) => c.id === values.category_id)?.slug;
    await revalidateCatalog([`/products/${values.slug}`, ...(categorySlug ? [`/category/${categorySlug}`] : [])]);
    router.push("/admin/products");
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="space-y-4 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide">Basic details</h2>
          <label className="block text-sm font-medium">Product name *
            <input value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} required className={adminField} />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-sm font-medium sm:col-span-2">URL slug *
              <input value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} required pattern="[a-z0-9-]+" className={adminField} />
            </label>
            <label className="block text-sm font-medium">SKU *<input name="sku" required defaultValue={product?.sku} className={`${adminField} uppercase`} /></label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">Category *
              <select key={categories.length ? "loaded" : "loading"} name="category_id" required defaultValue={product?.category_id ?? ""} className={adminField}>
                <option value="" disabled>Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Brand<input name="brand" defaultValue={product?.brand ?? ""} className={adminField} /></label>
            <label className="block text-sm font-medium">Country of origin
              <input name="country_of_origin" list="origin-countries" defaultValue={product?.country_of_origin ?? ""} maxLength={60} placeholder="e.g. India, China, Japan" className={adminField} />
              <datalist id="origin-countries">{ORIGIN_COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>
            </label>
            <label className="block text-sm font-medium sm:col-span-2">Manufacturer / importer <span className="font-normal text-slate-500">(name &amp; address – shown on the product page, required by Legal Metrology rules for online sale)</span>
              <textarea name="manufacturer" rows={2} defaultValue={product?.manufacturer ?? ""} maxLength={300} placeholder="e.g. Delta Electronics, Taoyuan, Taiwan – Imported &amp; sold by: PCBDukaan, your city" className={adminField} />
            </label>
            <label className="block text-sm font-medium sm:col-span-2">Replaces part numbers <span className="font-normal text-slate-500">(other brands, comma separated – customers can search by these)</span>
              <input name="equivalents" defaultValue={product?.equivalents ?? ""} maxLength={500} placeholder="e.g. Omron E2E-X8MD1, Autonics PR18-8DN, Mean Well NDR-120-24" className={adminField} />
            </label>
          </div>
          <label className="block text-sm font-medium">Short description<input name="short_description" maxLength={200} defaultValue={product?.short_description ?? ""} className={adminField} /></label>
          <label className="block text-sm font-medium">Full description<textarea name="description" rows={6} defaultValue={product?.description ?? ""} className={adminField} /></label>
        </section>

        <section className="space-y-4 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide">Google &amp; search (SEO)</h2>
          <p className="text-xs text-slate-500">Optional. Leave a box empty to keep the usual text: the product name as the title, and the short description with price and stock as the Google snippet.</p>
          <label className="block text-sm font-medium">SEO title <Counter n={seoTitle.trim().length} limit={SEO_TITLE_LIMIT} />
            <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} maxLength={SEO_TITLE_MAX} placeholder={name || "e.g. BC547 NPN Transistor 45V 100mA TO-92 – Buy Online"} className={adminField} />
          </label>
          <label className="block text-sm font-medium">Meta description (Google snippet) <Counter n={seoDescription.trim().length} limit={SEO_DESCRIPTION_LIMIT} />
            <textarea value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} rows={3} maxLength={SEO_DESCRIPTION_MAX} placeholder="e.g. Buy BC547 NPN transistors online in India. In stock, ships in 24 hours, GST invoice." className={adminField} />
          </label>
          <label className="block text-sm font-medium">Search keywords <span className="font-normal text-slate-500">(comma separated – other names, spellings and uses customers type; the site search finds the product by these)</span>
            <input value={searchKeywords} onChange={(e) => setSearchKeywords(e.target.value)} maxLength={SEARCH_KEYWORDS_MAX} placeholder="e.g. bc 547, npn transistor, small signal transistor, general purpose transistor" className={adminField} />
          </label>
          <div className="rounded border border-slate-200 bg-slate-50 p-3 text-sm" aria-label="Google preview">
            <p className="text-xs text-slate-500">pcbdukaan.com › products › {slug || slugify(name) || "…"}</p>
            <p className="truncate text-base text-[#1a0dab]">{seoTitlePreview(seoTitle, name || "Product name")}</p>
            <p className="line-clamp-2 text-slate-600">{seoDescription.trim() || "Short description, price and stock (the usual snippet)."}</p>
          </div>
        </section>

        <section className="space-y-4 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="flex items-center justify-between text-sm font-bold uppercase tracking-wide">Photos <span className={`rounded-full px-2 py-0.5 text-xs normal-case ${images.length >= MAX_IMAGES ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{images.length} / {MAX_IMAGES}</span></h2>
          <div className="flex flex-wrap gap-3">
            {images.map((src, i) => (
              <div key={src} className="relative h-24 w-24 overflow-hidden rounded border border-slate-200 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-contain" />
                {i === 0 && <span className="absolute left-0 top-0 bg-brand-600 px-1 text-[10px] font-bold text-white">MAIN</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 px-1 text-xs text-white">
                  <button type="button" disabled={i === 0} onClick={() => setImages((cur) => { const n = [...cur]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })} aria-label="Move left">◀</button>
                  <button type="button" onClick={() => setImages((cur) => cur.filter((_, j) => j !== i))} aria-label="Remove image">✕</button>
                </div>
              </div>
            ))}
            {images.length < MAX_IMAGES && (
              <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-slate-300 text-center text-xs text-slate-500 hover:border-brand-600">
                {uploading ? "Uploading…" : <><span className="text-2xl">＋</span>Add photos</>}
                <input type="file" accept="image/*" multiple disabled={uploading} className="sr-only" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />
              </label>
            )}
          </div>
          <p className="text-xs text-slate-500">Up to {MAX_IMAGES} photos – JPG, PNG or WebP under 5 MB (large photos are shrunk automatically). Select several at once. The first photo is the main one; use ◀ to change the order. Tip: front, back, both sides of the board, label / part number, connectors, and the product in use.</p>
        </section>

        <section className="space-y-4 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide">Videos</h2>
          <div className="flex flex-wrap gap-3">
            {videos.map((src, i) => (
              <div key={src} className="relative w-40 overflow-hidden rounded border border-slate-200 bg-black">
                <video src={src} className="h-24 w-full object-cover" muted preload="metadata" />
                <button type="button" onClick={() => setVideos((cur) => cur.filter((_, j) => j !== i))} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-xs text-white" aria-label="Remove video">✕</button>
              </div>
            ))}
            <label className="flex h-24 w-40 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-slate-300 text-center text-xs text-slate-500 hover:border-brand-600">
              {videoUploading ? "Uploading…" : <><span className="text-2xl">🎬</span>Add videos</>}
              <input type="file" accept="video/mp4,video/webm,video/quicktime" multiple className="sr-only" onChange={(e) => { onVideos(e.target.files); e.target.value = ""; }} />
            </label>
          </div>
          <p className="text-xs text-slate-500">MP4 or WebM up to 50 MB each — e.g. a working demo or how to wire it. Shown in the product gallery.</p>
        </section>

        <section className="space-y-3 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide">Specifications</h2>
          {specs.map((r, i) => (
            <div key={i} className="flex gap-2">
              <input value={r.k} onChange={(e) => setSpecs((s) => s.map((x, j) => (j === i ? { ...x, k: e.target.value } : x)))} placeholder="e.g. Voltage" className={`${adminField} mt-0`} aria-label="Specification name" />
              <input value={r.v} onChange={(e) => setSpecs((s) => s.map((x, j) => (j === i ? { ...x, v: e.target.value } : x)))} placeholder="e.g. 5V" className={`${adminField} mt-0`} aria-label="Specification value" />
              <button type="button" onClick={() => setSpecs((s) => s.filter((_, j) => j !== i))} className="px-2 text-red-600" aria-label="Remove">✕</button>
            </div>
          ))}
          <button type="button" onClick={() => setSpecs((s) => [...s, { k: "", v: "" }])} className="text-sm font-semibold text-brand-700">+ Add specification</button>
        </section>

        <section className="space-y-3 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide">FAQs</h2>
          {faqs.map((x, i) => (
            <div key={i} className="space-y-2 rounded border border-slate-200 p-3">
              <input value={x.q} onChange={(e) => setFaqs((s) => s.map((y, j) => (j === i ? { ...y, q: e.target.value } : y)))} placeholder="Question" className={`${adminField} mt-0`} aria-label="Question" />
              <textarea value={x.a} onChange={(e) => setFaqs((s) => s.map((y, j) => (j === i ? { ...y, a: e.target.value } : y)))} placeholder="Answer" rows={2} className={`${adminField} mt-0`} aria-label="Answer" />
              <button type="button" onClick={() => setFaqs((s) => s.filter((_, j) => j !== i))} className="text-xs font-semibold text-red-600">Remove</button>
            </div>
          ))}
          <button type="button" onClick={() => setFaqs((s) => [...s, { q: "", a: "" }])} className="text-sm font-semibold text-brand-700">+ Add FAQ</button>
        </section>

        <section className="space-y-3 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide">Technical data (customers can download)</h2>
          <p className="text-xs text-slate-500">Datasheets, manuals, wiring diagrams, drawings: PDF, Word, Excel, ZIP, images, DWG/STEP – up to 25 MB each. The name is what customers see.</p>
          {docs.map((d, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              {d.type && <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">{d.type}</span>}
              <input value={d.name} onChange={(e) => setDocs((s) => s.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)))} placeholder="Datasheet" className={`${adminField} mt-0`} aria-label="Document name" />
              <input value={d.url} onChange={(e) => setDocs((s) => s.map((y, j) => (j === i ? { ...y, url: e.target.value } : y)))} placeholder="https://…" className={`${adminField} mt-0`} aria-label="Document link" />
              <button type="button" onClick={() => setDocs((s) => s.filter((_, j) => j !== i))} className="px-2 text-red-600" aria-label="Remove">✕</button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <label className={`cursor-pointer rounded-md bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700 ${docUploading ? "pointer-events-none opacity-60" : ""}`}>
              {docUploading ? `Uploading ${docUploading}…` : "⬆ Upload files"}
              <input type="file" multiple accept={DOC_ACCEPT} className="sr-only" onChange={(e) => { addDocs(e.target.files); e.target.value = ""; }} />
            </label>
            <button type="button" onClick={() => setDocs((s) => [...s, { name: "", url: "" }])} className="text-sm font-semibold text-brand-700">+ Add link instead</button>
          </div>
        </section>
      </div>

      <aside className="space-y-6">
        <section className="space-y-4 rounded-md bg-white p-5 ring-1 ring-slate-200">
          <h2 className="text-sm font-bold uppercase tracking-wide">Price &amp; stock</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium">Price excl. GST (₹) *<input name="price" type="number" min={0} step="0.01" required defaultValue={product?.price} className={adminField} /></label>
            <label className="block text-sm font-medium">MRP (₹)<input name="mrp" type="number" min={0} step="0.01" defaultValue={product?.mrp ?? ""} className={adminField} /></label>
            <label className="col-span-2 block text-sm font-medium">Bulk price breaks <span className="font-normal text-slate-500">(optional – quantity:price excl. GST, e.g. <code>10:2050; 25:1990</code> = 10+ pcs ₹2,050 each, 25+ pcs ₹1,990 each)</span>
              <input name="price_tiers" defaultValue={tiersText(product?.price_tiers)} placeholder="10:2050; 25:1990" className={adminField} />
            </label>
            <label className="block text-sm font-medium">Stock *<input name="stock" type="number" min={0} required defaultValue={product?.stock ?? 0} className={adminField} /></label>
            <label className="block text-sm font-medium">Warranty (months)<input name="warranty_months" type="number" min={0} defaultValue={product?.warranty_months ?? 0} className={adminField} /></label>
            <label className="col-span-2 block text-sm font-medium">HSN code<input name="hsn_code" defaultValue={product?.hsn_code ?? ""} placeholder="blank = use the category’s HSN" className={adminField} /></label>
            <label className="col-span-2 block text-sm font-medium">BIS registration no. <span className="font-normal text-slate-500">(required by law for SMPS / adaptors up to 48 V – shown on the product page)</span><input name="bis_number" defaultValue={product?.bis_number ?? ""} maxLength={40} placeholder="e.g. R-41012345" className={`${adminField} uppercase`} /></label>
          </div>
          <p className="text-xs text-slate-500">Enter prices <b>excluding GST</b>. 18% GST is added at checkout. Price <b>0</b> = “Price on request”: no Add to cart, customers send a Request price form instead.</p>
          <fieldset className="text-sm">
            <legend className="font-medium">Imported to order – working days before dispatch</legend>
            <span className="mt-1 flex items-center gap-2">
              <input name="lead_days_min" type="number" min={1} max={120} aria-label="From days" defaultValue={product?.lead_days_min ?? ""} className={adminField} /> to
              <input name="lead_days_max" type="number" min={1} max={120} aria-label="To days" defaultValue={product?.lead_days_max ?? ""} className={adminField} />
            </span>
            <span className="text-xs text-slate-500">Leave empty when the item is in your own stock.</span>
          </fieldset>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="ready_to_dispatch" defaultChecked={product?.ready_to_dispatch ?? true} className="h-4 w-4 accent-brand-600" />Ready to dispatch (ships in 24h)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} className="h-4 w-4 accent-brand-600" />Featured (shows in Deals of the day)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="exchange_available" defaultChecked={product?.exchange_available ?? false} className="h-4 w-4 accent-brand-600" />Exchange offer (customer sends back the old faulty board)</label>
          <label className="block text-sm font-medium">Exchange price (₹, before GST) <span className="font-normal text-slate-500">– optional, shown as “from”</span><input name="exchange_price" type="number" min={1} step="0.01" defaultValue={product?.exchange_price ?? ""} className={adminField} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_new_arrival" defaultChecked={product?.is_new_arrival ?? !product} className="h-4 w-4 accent-brand-600" />New arrival (shows in New arrivals with a NEW badge)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} className="h-4 w-4 accent-brand-600" />Visible in store</label>
        </section>
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex gap-3">
          <button disabled={saving || uploading || videoUploading} className={`${adminButton} flex-1 py-2.5`}>{saving ? "Saving…" : product ? "Save changes" : "Create product"}</button>
          <Link href="/admin/products" className="rounded-md px-4 py-2.5 text-sm font-semibold text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50">Cancel</Link>
        </div>
      </aside>
    </form>
  );
}

// Only include "equivalents" when it's used, so saving still works before migration 009 adds the column.
function equivalentsPatch(value: string, current: string | null | undefined): { equivalents?: string | null } {
  if (value) return { equivalents: value };
  return current ? { equivalents: null } : {};
}

// Imported to order (migration 043): only sent when used, so saving still works before the update.
function leadPatch(min: number | null, max: number | null, product?: Product): { lead_days_min?: number | null; lead_days_max?: number | null } {
  if (min || max) {
    const [a, b] = [min || max!, max || min!];
    return { lead_days_min: Math.min(a, b), lead_days_max: Math.max(a, b) };
  }
  return product?.lead_days_max || product?.lead_days_min ? { lead_days_min: null, lead_days_max: null } : {};
}

// SEO fields (migration 041): each one only sent when filled in or when clearing a saved value,
// so saving still works on a database without the update.
function seoPatch(title: string, description: string, keywords: string, product?: Product) {
  const patch: { seo_title?: string | null; seo_description?: string | null; search_keywords?: string | null } = {};
  const t = title.replace(/\s+/g, " ").trim();
  const d = description.replace(/\s+/g, " ").trim();
  const k = normalizeKeywords(keywords);
  if (t || product?.seo_title) patch.seo_title = t || null;
  if (d || product?.seo_description) patch.seo_description = d || null;
  if (k || product?.search_keywords) patch.search_keywords = k || null;
  return patch;
}

// Characters used, turning amber past what Google shows.
function Counter({ n, limit }: { n: number; limit: number }) {
  return <span className={`float-right text-xs font-normal ${n > limit ? "text-amber-700" : "text-slate-500"}`}>{n} / {limit}{n > limit ? " – Google may cut the rest" : ""}</span>;
}

// Only include "is_new_arrival" when it's used, so saving still works before migration 010 adds the column.
function newArrivalPatch(checked: boolean, current: boolean | undefined): { is_new_arrival?: boolean } {
  if (checked) return { is_new_arrival: true };
  return current ? { is_new_arrival: false } : {};
}

const MAX_IMAGES = 10;
const ORIGIN_COUNTRIES = ["India", "China", "Taiwan", "Japan", "South Korea", "Germany", "USA", "Italy", "France", "United Kingdom", "Switzerland", "Singapore", "Malaysia", "Thailand", "Vietnam", "Czech Republic", "Denmark", "Sweden"];

// Manufacturer / origin (migration 021) are only sent when used, so saving still works before the update.
function originPatch(manufacturer: string, origin: string, product?: { manufacturer?: string | null; country_of_origin?: string | null } | null) {
  const patch: { manufacturer?: string | null; country_of_origin?: string | null } = {};
  if (manufacturer || product?.manufacturer) patch.manufacturer = manufacturer || null;
  if (origin || product?.country_of_origin) patch.country_of_origin = origin || null;
  return patch;
}

// Only include "bis_number" when it's used, so saving still works before migration 016 adds the column.
function bisPatch(value: string, current: string | null | undefined): { bis_number?: string | null } {
  if (value) return { bis_number: value };
  return current ? { bis_number: null } : {};
}

// Exchange fields (migration 018) are only sent when used, so saving still works before the update.
function exchangePatch(on: boolean, price: number | null, product?: { exchange_available?: boolean; exchange_price?: number | null } | null) {
  const patch: { exchange_available?: boolean; exchange_price?: number | null } = {};
  if (on || product?.exchange_available) patch.exchange_available = on;
  if (price != null || product?.exchange_price != null) patch.exchange_price = price && price > 0 ? price : null;
  return patch;
}
