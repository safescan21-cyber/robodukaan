import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "@/i18n/client";
import { getAlsoBought, getProduct, getRelatedProducts } from "@/lib/data";
import { ProductQuestions } from "@/components/ProductQuestions";
import { CompareButton } from "@/components/CompareProvider";
import { validTiers } from "@/lib/pricing";
import { discountPercent, formatINR, FREE_SHIPPING_FROM, GST_RATE, gstFor, importLead, onRequest, productImage, SHIPPING_FEE, shippingFor } from "@/lib/format";
import { JsonLd } from "@/components/JsonLd";
import { STORE } from "@/lib/constants";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pcbdukaan.com";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductRow, SectionHeading } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { PhotoCredit } from "@/components/MachineArt";
import { typicalProductPhoto } from "@/lib/product-photos";
import { Tabs } from "@/components/Tabs";
import { ProductReviews } from "@/components/ProductReviews";
import { WishlistButton } from "@/components/WishlistButton";
import { ShareButtons } from "@/components/ShareButtons";
import type { ProductDocument } from "@/lib/types";
import { QuoteForm } from "@/components/QuoteForm";
import { DeliveryCheck } from "@/components/DeliveryCheck";
import { StockAlert } from "@/components/StockAlert";
import { RecentlyViewed, RecordView } from "@/components/RecentlyViewed";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { getT, alternatesFor } from "@/i18n/server";
import { Stars } from "@/components/Stars";
import { pageSeo, pageSeoMeta } from "@/lib/page-seo";
import { allKeywords, seoDescription, seoTitle, usualProductDescription } from "@/lib/product-seo";
import { PRODUCT_GUIDES } from "@/lib/product-guides";

export async function generateMetadata(props: PageProps<"/[lang]/products/[slug]">) {
  const { slug } = await props.params;
  const product = await getProduct(slug);
  const { t, locale } = await getT();
  if (!product) return { title: t("product.notFound") };
  const image = productImage(product);
  // SEO words saved in Admin → SEO → Products (or Admin → Products) win; blank fields keep the usual title and description.
  const guide = pageSeoMeta(`/products/${product.slug}`, locale);
  const title = seoTitle(product) ?? guide.title ?? product.name;
  const description = seoDescription(product) ?? guide.description ?? usualProductDescription(product, t);
  const keywords = allKeywords(product);
  const ogTitle = typeof title === "string" ? title : (title as { absolute?: string }).absolute ?? product.name;
  return {
    title,
    description,
    ...(keywords.length ? { keywords } : {}),
    alternates: await alternatesFor(`/products/${product.slug}`),
    openGraph: { type: "website", title: ogTitle, description: description ?? undefined, url: `/products/${product.slug}`, images: image ? [image] : [{ url: "/og.png", width: 1200, height: 630 }] },
  };
}

export default function ProductPage(props: PageProps<"/[lang]/products/[slug]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Suspense fallback={<div className="h-[480px] animate-pulse rounded-md bg-slate-100" />}>
        <ProductDetail params={props.params} />
      </Suspense>
    </div>
  );
}

async function ProductDetail({ params }: Pick<PageProps<"/[lang]/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const [relatedAll, alsoBought] = await Promise.all([getRelatedProducts(product, 10), getAlsoBought(product.id, 6)]);
  const related = relatedAll.filter((r) => !alsoBought.some((a) => a.id === r.id));
  const off = discountPercent(product.price, product.mrp);
  const tiers = validTiers(product.price_tiers, product.price);
  const { t, locale } = await getT();
  const specs = Object.entries(product.specs ?? {});
  const h1 = pageSeo(`/products/${product.slug}`, locale)?.h1 ?? product.name;
  const guide = PRODUCT_GUIDES[product.slug] ?? [];
  const images = [...product.images, ...(product.image_url && !product.images.includes(product.image_url) ? [product.image_url] : [])];
  const icon = product.category?.icon ?? "chip";
  // No photo uploaded yet → a credited "typical photo" (never put in the Google JSON-LD below).
  const typical = typicalProductPhoto(product.slug);
  // Price on request (price 0): no cart, no delivery estimate; the Request price form is the main action.
  const por = onRequest(product);
  // Imported to order: dispatched after this many working days, so never shown as "in stock".
  const lead = product.stock > 0 ? importLead(product) : null;

  // Questions buyers (and AI assistants) ask about every product – answered from this product's own price,
  // stock and the shop's policies, shown in the FAQ tab and sent to Google as FAQPage data.
  const tierText = tiers.map((tr) => `${tr.min_qty}+ pcs ${formatINR(tr.price)}`).join(", ");
  const faqs = [
    ...product.faqs,
    { q: t("faq.priceQ", { name: product.name }), a: por
        ? t("faq.porA", { email: STORE.email })
        : t("faq.priceA", { price: formatINR(product.price), rate: GST_RATE, withGst: formatINR(product.price + gstFor(product.price)) }) + (tierText ? t("faq.tiersA", { tiers: tierText }) : "") },
    ...(por ? [] : [{ q: t("faq.stockQ"), a: lead ? t("faq.stockImportA", lead) : product.stock > 0 ? t("faq.stockInA") : t("faq.stockOutA", { email: STORE.email }) }]),
    { q: t("faq.payQ"), a: t("faq.payA") },
    ...(por ? [] : [{ q: t("faq.shipQ"), a: t("faq.shipA", { free: formatINR(FREE_SHIPPING_FROM), fee: formatINR(SHIPPING_FEE) }) }]),
    { q: t("faq.returnQ"), a: `${t("ship.r1")} ${t("ship.r3")}` },
  ];

  const tabs = [
    {
      id: "description",
      label: t("product.description"),
      content: (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <p className="whitespace-pre-line">{product.description || product.short_description || t("product.noDescription")}</p>
          {specs.length > 0 && (
            <div>
              <p className="mb-2 font-semibold text-slate-900">{t("product.keyFeatures")}</p>
              <ul className="list-disc space-y-1 pl-5">
                {specs.slice(0, 6).map(([k, v]) => <li key={k}><span className="font-medium">{k}:</span> {String(v)}</li>)}
              </ul>
            </div>
          )}
        </div>
      ),
    },
    ...(specs.length
      ? [{
          id: "specs",
          label: t("product.specifications"),
          content: (
            <table className="w-full max-w-2xl text-sm">
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k} className="border-b border-slate-100 last:border-0">
                    <th scope="row" className="w-2/5 bg-slate-50 px-4 py-2 text-left font-medium text-slate-600">{k}</th>
                    <td className="px-4 py-2">{String(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ),
        }]
      : []),
    ...(product.documents.length
      ? [{
          id: "docs",
          label: t("product.techData"),
          content: (
            <DocList docs={product.documents} t={t} />
          ),
        }]
      : []),
    ...(faqs.length
      ? [{
          id: "faqs",
          label: t("product.faqs"),
          content: (
            <div className="space-y-2">
              {faqs.map((f, i) => (
                <details key={i} className="rounded border border-slate-200 p-3 text-sm">
                  <summary className="cursor-pointer font-semibold">{f.q}</summary>
                  <p className="mt-2 text-slate-700">{f.a}</p>
                </details>
              ))}
            </div>
          ),
        }]
      : []),
    {
      id: "reviews",
      label: t("product.reviewsTab", { count: product.rating_count }),
      content: <ProductReviews productId={product.id} slug={product.slug} />,
    },
    {
      id: "questions",
      label: t("qa.tab"),
      content: <ProductQuestions productId={product.id} slug={product.slug} />,
    },
  ];

  const priceWithGst = Math.round((product.price + gstFor(product.price)) * 100) / 100;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.short_description ?? product.description ?? undefined,
    ...(images.length ? { image: images } : {}),
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(product.category ? { category: product.category.name } : {}),
    ...(product.country_of_origin ? { countryOfOrigin: { "@type": "Country", name: product.country_of_origin } } : {}),
    ...(product.manufacturer ? { manufacturer: { "@type": "Organization", name: product.manufacturer.split("\n")[0].trim() } } : {}),
    // No offer for price-on-request products: there is no public price to show in search results.
    ...(por ? {} : { offers: {
      "@type": "Offer",
      url: `${SITE}/products/${product.slug}`,
      priceCurrency: "INR",
      price: priceWithGst.toFixed(2),
      priceSpecification: { "@type": "UnitPriceSpecification", price: priceWithGst.toFixed(2), priceCurrency: "INR", valueAddedTaxIncluded: true },
      availability: lead ? "https://schema.org/BackOrder" : product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "PCBDukaan" },
      // Shipping & returns as on /shipping-returns: free over ₹499 (else ₹49), dispatch in 1 day, 2–7 days in transit,
      // replacement within 7 days for damaged or defective items.
      shippingDetails: {
        "@type": "OfferShippingDetails",
        // With GST, as the checkout charges it and as the Google Merchant feed sends it (₹49 + 18% = ₹57.82).
        shippingRate: { "@type": "MonetaryAmount", value: shippingFor(product.price) + gstFor(shippingFor(product.price)), currency: "INR" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          // Google counts calendar days: working days are converted for a 6-day week.
          handlingTime: { "@type": "QuantitativeValue", minValue: lead ? lead.min : 0, maxValue: lead ? Math.ceil((lead.max * 7) / 6) : 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 7, unitCode: "DAY" },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "IN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
      },
    } }),
    ...(product.rating_count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating_avg.toFixed(1), reviewCount: product.rating_count } } : {}),
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE}/products` },
      ...(product.category ? [{ "@type": "ListItem", position: 3, name: product.category.name, item: `${SITE}/category/${product.category.slug}` }] : []),
      { "@type": "ListItem", position: product.category ? 4 : 3, name: product.name, item: `${SITE}/products/${product.slug}` },
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <JsonLd data={breadcrumbs} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }} />
      <Breadcrumbs
        schema={false}
        items={[
          { label: t("nav.shop"), href: "/products" },
          ...(product.category ? [{ label: product.category.name, href: `/category/${product.category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 rounded-md bg-white p-4 ring-1 ring-slate-200 sm:p-6 lg:grid-cols-2">
        <div>
          <ProductGallery images={images.length ? images : typical ? [typical.url] : []} videos={product.videos} icon={icon} name={product.name} />
          {!images.length && typical && <PhotoCredit photo={{ ...typical, representative: true }} kind="product" className="mt-2 text-slate-500" />}
        </div>

        <div>
          {product.is_new_arrival && <span className="mb-1 inline-block rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-bold uppercase text-white">{t("product.newBadge")}</span>}
          <h1 className="text-2xl font-bold leading-snug text-slate-900">{h1}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            {product.rating_count > 0 && <Stars value={product.rating_avg} count={product.rating_count} />}
            <span>{t("product.sku")}: <span className="text-slate-700">{product.sku}</span></span>
            {(product.hsn_code || product.category?.hsn_code) && <span>{t("product.hsn")}: <span className="text-slate-700">{product.hsn_code || product.category?.hsn_code}</span></span>}
            {product.brand && <span>{t("product.brand")}: <span className="text-slate-700">{product.brand}</span></span>}
          </div>

          {por ? (
            <div className="mt-4 border-y border-slate-100 py-4">
              <span className="text-3xl font-extrabold text-brand-700">{t("price.onRequest")}</span>
              <p className="mt-1 text-xs text-slate-500">{t("price.onRequestNote")}</p>
            </div>
          ) : (
          <div className="mt-4 flex flex-wrap items-baseline gap-3 border-y border-slate-100 py-4">
            <span className="text-3xl font-extrabold text-brand-700">{formatINR(product.price)}</span>
            {product.mrp && product.mrp > product.price && (
              <>
                <span className="text-lg text-slate-500 line-through">{formatINR(product.mrp)}</span>
                <span className="rounded bg-red-600 px-2 py-0.5 text-sm font-bold text-white">{t("product.off", { off })}</span>
              </>
            )}
            <span className="w-full text-xs text-slate-500">
              {t("product.exclGst")} · <span className="font-semibold text-slate-700">{formatINR(product.price + gstFor(product.price))}</span> {t("product.inclGst", { rate: GST_RATE })}
            </span>
          </div>
          )}

          {tiers.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-md ring-1 ring-emerald-200">
              <p className="bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900">💰 {t("tiers.title")}</p>
              <table className="w-full text-sm">
                <tbody>
                  {[{ min_qty: 1, price: product.price }, ...tiers].map((tier, i, all) => (
                    <tr key={tier.min_qty} className="border-t border-emerald-100">
                      <td className="px-3 py-1.5 text-slate-700">{all[i + 1] ? t("tiers.range", { from: tier.min_qty, to: all[i + 1].min_qty - 1 }) : t("tiers.plus", { from: tier.min_qty })}</td>
                      <td className="px-3 py-1.5 text-end font-semibold">{formatINR(tier.price)} <span className="text-xs font-normal text-slate-500">{t("tiers.each")}</span></td>
                      <td className="w-20 px-3 py-1.5 text-end text-xs font-semibold text-emerald-700">{i > 0 ? t("tiers.save", { pct: Math.round((1 - tier.price / product.price) * 100) }) : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {product.short_description && <p className="mt-4 text-slate-700">{product.short_description}</p>}
          {product.equivalents && (
            <p className="mt-3 rounded bg-sky-50 px-3 py-2 text-sm text-sky-900 ring-1 ring-sky-100">
              🔁 <b>{t("product.replaces")}:</b> {product.equivalents}
            </p>
          )}

          <ul className="mt-4 space-y-1 text-sm">
            {por ? (
              <li className="font-semibold text-emerald-700">✓ {t(product.stock > 0 ? "product.inStock" : "price.availableToOrder")}</li>
            ) : lead ? (
              <li className="rounded bg-amber-50 px-3 py-2 font-semibold text-amber-900 ring-1 ring-amber-200">🌏 {t("product.importOrder", lead)}</li>
            ) : (
            <li className={product.stock > 0 ? "font-semibold text-emerald-700" : "font-semibold text-red-600"}>
              {product.stock > 10 ? `✓ ${t("product.inStock")}` : product.stock > 0 ? `⚠ ${t("product.onlyLeft", { n: product.stock })}` : `✕ ${t("product.outOfStock")}`}
            </li>
            )}
            {!por && !lead && product.stock > 0 && product.ready_to_dispatch && <li className="text-slate-600">⚡ {t("product.readyDispatch")}</li>}
            {product.warranty_months > 0 && <li className="text-slate-600">🛡 {t("product.warranty", { n: product.warranty_months })}</li>}
            {product.bis_number && <li className="text-slate-600">✅ {t("product.bis")}: <span className="font-mono">{product.bis_number}</span></li>}
            {product.country_of_origin && <li className="text-slate-600">🌐 {t("product.origin")}: <span className="font-medium text-slate-800">{product.country_of_origin}</span></li>}
            {product.manufacturer && <li className="whitespace-pre-line text-slate-600">🏭 {t("product.manufacturer")}: <span className="text-slate-800">{product.manufacturer}</span></li>}
          </ul>

          {por ? (
            <div id="request-price" className="mt-5 scroll-mt-24">
              <QuoteForm productId={product.id} productName={`${product.name} (${product.sku})`} variant="price" startOpen />
            </div>
          ) : (
          <div className="mt-5">
            <AddToCartButton product={product} withQuantity buyNow />
          </div>
          )}
          {product.documents.length > 0 && (
            <div className="mt-4 rounded-md bg-slate-50 p-3 ring-1 ring-slate-200">
              <p className="mb-2 text-sm font-bold">📑 {t("product.techData")}</p>
              <DocList docs={product.documents} t={t} />
            </div>
          )}
          <div className="mt-3 space-y-2">
            {!por && product.stock <= 0 && <StockAlert productId={product.id} />}
            {!por && <DeliveryCheck price={product.price} lead={lead} />}
            {product.exchange_available && (
              <div className="mb-3 rounded-md bg-sky-50 p-4 text-sm ring-1 ring-sky-200">
                <p className="font-bold text-sky-900">🔁 {t("exchange.title")}</p>
                <p className="mt-1 text-sky-900">
                  {product.exchange_price ? t("exchange.textPrice", { price: formatINR(product.exchange_price) }) : t("exchange.text")}
                </p>
                <div className="mt-3"><QuoteForm productId={product.id} productName={product.name} variant="exchange" /></div>
              </div>
            )}
            {!por && <QuoteForm productId={product.id} productName={product.name} />}
            <WhatsAppButton text={`${t("whatsapp.productMsg")} ${product.name} (${product.sku}) ${SITE}/products/${product.slug}`} />
            <WhatsAppButton share text={`${product.name} – ${por ? t("price.onRequest") : formatINR(priceWithGst)} ${SITE}/products/${product.slug}`} />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="flex flex-wrap items-center gap-3"><WishlistButton productId={product.id} variant="full" /><CompareButton productId={product.id} /></span>
            <ShareButtons name={product.name} path={`/products/${product.slug}`} />
          </div>

          {!por && <div className="mt-5 grid grid-cols-3 gap-2 rounded-md bg-slate-50 p-3 text-center text-xs text-slate-600">
            <div><p className="text-lg">🚚</p>{t("product.freeShipOver", { amount: formatINR(FREE_SHIPPING_FROM) })}</div>
            <div><p className="text-lg">💵</p>{t("trust.cod")}</div>
            <div><p className="text-lg">🔁</p>{t("product.replacement")}</div>
          </div>}

          {product.category && (
            <p className="mt-4 text-sm text-slate-500">
              {t("product.category")}: <Link href={`/category/${product.category.slug}`} className="text-brand-700 hover:underline">{product.category.name}</Link>
            </p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <Tabs tabs={tabs} />
      </div>

      {guide.length > 0 && (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {guide.map((g) => (
            <section key={g.h2} className="rounded-md bg-white p-5 text-sm ring-1 ring-slate-200">
              <h2 className="text-lg font-bold text-slate-900">{g.h2}</h2>
              {g.text && <p className="mt-2 leading-relaxed text-slate-700">{g.text}</p>}
              {g.points?.length ? <ul className="mt-2 list-disc space-y-1 ps-5 text-slate-700">{g.points.map((x) => <li key={x}>{x}</li>)}</ul> : null}
              {g.links?.length ? (
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                  {g.links.map((l) => <Link key={l.href} href={l.href} className="font-semibold text-brand-700 hover:underline">{l.label} <span className="inline-block rtl:-scale-x-100">→</span></Link>)}
                </p>
              ) : null}
            </section>
          ))}
        </div>
      )}

      {alsoBought.length > 0 && (
        <section className="mt-10">
          <SectionHeading title={t("also.title")} />
          <ProductRow products={alsoBought} />
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10">
          <SectionHeading title={t("product.related")} href={product.category ? `/category/${product.category.slug}` : undefined} />
          <ProductRow products={related} />
        </section>
      )}
      <div className="mt-10"><RecentlyViewed exclude={product.slug} /></div>
      <RecordView item={{ slug: product.slug, name: product.name, price: product.price, image: productImage(product) }} />
    </>
  );
}

// Technical data downloads. Uploaded files (Supabase storage) get ?download= so they save with a proper
// name instead of opening in the tab; older plain links open as before.
function docHref(d: ProductDocument) {
  if (!d.url.includes("/storage/v1/object/public/")) return d.url;
  const ext = d.type ?? d.url.split(".").pop() ?? "";
  const file = `${d.name.replace(/[^\w\s.-]+/g, "").trim().replace(/\s+/g, "-") || "file"}${ext ? `.${ext}` : ""}`;
  return `${d.url}?download=${encodeURIComponent(file)}`;
}

function fileSize(bytes?: number) {
  if (!bytes) return "";
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function DocList({ docs, t }: { docs: ProductDocument[]; t: (key: string) => string }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {docs.map((d) => (
        <li key={d.url}>
          <a href={docHref(d)} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 rounded px-1 py-1 hover:bg-white">
            <span className="w-11 shrink-0 rounded bg-slate-800 px-1 py-0.5 text-center text-[10px] font-bold uppercase text-white">{d.type ?? "link"}</span>
            <span className="min-w-0 flex-1 truncate font-semibold text-brand-700 group-hover:underline">{d.name}</span>
            {d.size ? <span className="shrink-0 text-xs text-slate-500">{fileSize(d.size)}</span> : null}
            <span className="shrink-0 text-xs font-semibold text-slate-600">⬇ {t("product.download")}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
