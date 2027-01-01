import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import { and, asc, eq, gt } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { CATALOG_PRODUCTS, CATALOG_GALLERY_IMAGES } from "@/data/catalog";
import { presentProduct } from "@/lib/product-pricing";
import { displayCode, faNum, STORE_ADDRESS, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";
import { photoVariant } from "@/lib/image-url";
import { getSiteUrl } from "@/lib/site-url";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import AddToCartPanel from "@/components/AddToCartPanel";
import ProductGallery from "@/components/ProductGallery";
import FavoriteButton from "@/components/FavoriteButton";
import CompareButton from "@/components/CompareButton";
import ShareButton from "@/components/ShareButton";
import TrackView from "@/components/TrackView";
import OffersCarousel from "@/components/OffersCarousel";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ code: string }> };

async function loadProduct(code: number): Promise<{ product: ProductForCard; related: ProductForCard[] } | null> {
  try {
    const db = await getDb();
    const [row] = await db.select().from(products)
      .where(and(eq(products.isActive, true), eq(products.code, code)))
      .limit(1);
    if (!row) return null;
    type ProductRow = typeof row;
    const shape = (r: ProductRow): ProductForCard =>
      presentProduct({ id: r.id, code: r.code, name: r.name, description: r.description, price: r.price, imageUrl: r.imageUrl, stock: r.stock, category: r.category, discountPercent: r.discountPercent });
    const relatedRows = await db.select().from(products)
      .where(and(eq(products.isActive, true), eq(products.category, row.category), gt(products.stock, 0)))
      .orderBy(asc(products.code))
      .limit(11);
    return { product: shape(row), related: relatedRows.filter((r) => r.id !== row.id).slice(0, 10).map(shape) };
  } catch {
    const item = CATALOG_PRODUCTS.find((p) => p.code === code);
    if (!item) return null;
    return { product: presentProduct({ ...item, canPurchase: false }), related: [] };
  }
}

const load = cache(loadProduct);

const compactProductTitle = (value: string) => {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= 58) return clean;
  return clean.slice(0, 57).replace(/\s+\S*$/, "").trim() + "…";
};

const specsOf = (description: string) =>
  description.replace(/^کد محصول:[^—]*—\s*/, "").split(/\s*\|\s*|\n+/).map((s) => s.trim()).filter(Boolean);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = Number((await params).code);
  const data = Number.isSafeInteger(code) ? await load(code) : null;
  if (!data) return { title: "محصول پیدا نشد", robots: { index: false } };
  const { product } = data;
  const specs = specsOf(product.description).filter((s) => !/شماره سریال|سریال/i.test(s)).slice(0, 3).join("، ");
  const price = product.price > 0 ? ` قیمت: ${faNum(product.price)} تومان.` : " برای استعلام قیمت تماس بگیرید.";
  const rawDescription = `خرید ${product.name} از فروشگاه نقشیران. ${specs}.${price} ارسال به سراسر کشور و تحویل حضوری در اصفهان.`;
  const description = rawDescription.length <= 155 ? rawDescription : `${rawDescription.slice(0, 152).replace(/\s+\S*$/, "").trim()}…`;
  const image = photoVariant(product.imageUrl, "medium");
  return {
    title: `${compactProductTitle(product.name)} | نقشیران`,
    description,
    alternates: { canonical: `/products/${product.code}` },
    openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: product.name, description, url: `/products/${product.code}`, images: [{ url: image, alt: product.name }] },
    twitter: { card: "summary_large_image", title: product.name, description, images: [image] },
  };
}

const TRUST: [string, string][] = [
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.7 1.7 0 1 0 0-.01M17 19a1.7 1.7 0 1 0 0-.01", "ارسال به سراسر کشور با هماهنگی فروشگاه یا تحویل حضوری در اصفهان"],
  ["M3 6h18v12H3zM3 10h18M7 15h3", "پرداخت با فیش واریزی؛ سفارش پس از تأیید فروشگاه نهایی می‌شود"],
  ["M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5", "ضمانت اصالت کالا و پشتیبانی تلفنی نقشیران"],
];

export default async function ProductPage({ params }: Props) {
  const code = Number((await params).code);
  const data = Number.isSafeInteger(code) && code > 0 ? await load(code) : null;
  if (!data) notFound();
  const { product, related } = data;
  const onRequest = product.price <= 0;
  const out = product.stock <= 0;
  const hasDiscount = !out && Boolean(product.discountPercent) && Boolean(product.originalPrice);
  const sku = displayCode(product.code);
  // Only render gallery photos explicitly listed in the product catalog.
  // Some recent inventory entries have a main photo only.
  const extra = CATALOG_GALLERY_IMAGES[product.code] ?? [];
  const specs = specsOf(product.description);
  const keySpecs = specs.slice(0, 4);
  const site = await getSiteUrl();
  const productUrl = site ? `${site}/products/${product.code}` : `/products/${product.code}`;
  const productImage = (path: string) => path.startsWith("http") || !site ? path : `${site}${path.startsWith("/") ? "" : "/"}${path}`;
  const detectedBrand = product.name.match(/\(([A-Za-z][\w\s.-]+)\)/)?.[1]?.trim();
  const conditionText = `${product.name} ${product.description}`;
  const itemCondition = /کارکرده|دست\s?دوم|دست‌دوم|استوک/i.test(conditionText)
    ? "https://schema.org/UsedCondition"
    : !/در\s+حد\s+نو/i.test(conditionText) && /(^|[\s،|])(?:نو|آکبند)(?:$|[\s،|])/i.test(conditionText)
      ? "https://schema.org/NewCondition"
      : undefined;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: specs.join("، ") || product.name,
      sku,
      category: product.category,
      image: [productImage(photoVariant(product.imageUrl, "medium")), ...extra.map(productImage)],
      url: productUrl,
      ...(detectedBrand ? { brand: { "@type": "Brand", name: detectedBrand } } : {}),
      ...(onRequest
        ? {}
        : {
            offers: {
              "@type": "Offer",
              url: productUrl,
              priceCurrency: "IRR",
              price: product.price * 10,
              availability: out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
              seller: { "@type": "Organization", name: "نقشیران" },
              ...(itemCondition ? { itemCondition } : {}),
            },
          }),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "فروشگاه", item: site ? `${site}/` : "/" },
        { "@type": "ListItem", position: 2, name: product.category ?? "محصولات", item: site ? `${site}/category/${encodeURIComponent(product.category ?? "")}` : `/category/${encodeURIComponent(product.category ?? "")}` },
        { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
      ],
    },
  ];

  return (
    <main className="dk-page pdp-page">
      <div className="nq-wrap nq-main">
        <TrackView code={product.code} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <nav aria-label="مسیر" className="crumbs">
          <Link href="/">فروشگاه</Link><span>›</span>
          <Link href={`/category/${encodeURIComponent(product.category ?? "")}`}>{product.category}</Link><span>›</span>
          <span className="cur">{product.name}</span>
        </nav>

        <section className="pdp3">
          <div className="pdp-media panel">
            {hasDiscount && <span className="pc-tag lg">{faNum(product.discountPercent!)}٪ تخفیف</span>}
            {out && <span className="pc-tag off lg">ناموجود</span>}
            <FavoriteButton code={product.code} name={product.name} className="lg" />
            <ProductGallery code={product.code} name={product.name} imageUrl={product.imageUrl} extra={extra} />
          </div>

          <div className="pdp-info panel">
            <p className="pdp-meta"><Link href={`/category/${encodeURIComponent(product.category ?? "")}`}>{product.category}</Link> · کد کالا {sku}</p>
            <h1>{product.name}</h1>
            {keySpecs.length > 0 && (
              <div>
                <h2 className="pdp-h">ویژگی‌های کلیدی</h2>
                <ul className="pdp-specs">{keySpecs.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            )}
            <ul className="pdp-trust">
              {TRUST.map(([path, text]) => (
                <li key={text}>
                  <span className="ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg></span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <aside className="pdp-buy panel" aria-label="خرید">
            <p className="pdp-seller">فروشنده: <b>فروشگاه نقشیران</b> · اصفهان</p>
            <div className="pdp-price">
              {onRequest ? (
                <p className="now">قیمت این کالا استعلامی است</p>
              ) : (
                <>
                  {hasDiscount && <p className="old"><del>{faNum(product.originalPrice!)}</del><span className="save">{faNum(product.discountPercent!)}٪ تخفیف</span></p>}
                  <p className="now">{faNum(product.price)}<small>تومان</small></p>
                  {hasDiscount && <p className="pdp-saving">{faNum(product.originalPrice! - product.price)} تومان سود شما</p>}
                </>
              )}
            </div>
            <p className={`pdp-stock ${out ? "out" : product.stock <= 3 ? "low" : ""}`}>
              <i />{out ? "ناموجود" : product.stock <= 3 ? `تنها ${faNum(product.stock)} عدد در انبار باقی مانده` : "موجود در انبار"}
            </p>
            {out || onRequest ? (
              <a href={STORE_PHONE_TEL} className="pc-btn big">
                {out ? "تماس برای اطلاع از موجودی" : "تماس برای استعلام قیمت"}: <span dir="ltr">{STORE_PHONE_DISPLAY}</span>
              </a>
            ) : (
              <AddToCartPanel product={product} />
            )}
            <div className="pdp-tools"><CompareButton code={product.code} name={product.name} label /><ShareButton title={product.name} /></div>
            <p className="pdp-addr">تحویل حضوری: {STORE_ADDRESS}</p>
          </aside>
        </section>

        <section className="panel" id="specs">
          <h2 className="nq-h" style={{ marginBottom: 12 }}>مشخصات و توضیحات</h2>
          {specs.length > 1 ? (
            <ul className="pdp-specs">{specs.map((s) => <li key={s}>{s}</li>)}</ul>
          ) : (
            <p className="pdp-desc">{specs[0] || "توضیحاتی ثبت نشده است."}</p>
          )}
        </section>

        {related.length > 0 && (
          <section className="panel" aria-label="محصولات مرتبط">
            <div className="sec-head"><h2 className="nq-h">محصولات مرتبط</h2></div>
            {related.length > 3 ? <OffersCarousel products={related} /> : <div className="pgrid">{related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>}
          </section>
        )}
      </div>

      {!onRequest && !out && (
        <div className="pdp-bar">
          <style>{"@media (max-width: 767px) { .cart-summary-bar { display: none !important; } }"}</style>
          <div className="pdp-bar-price"><small>قیمت</small><b>{faNum(product.price)}<em>تومان</em></b></div>
          <AddToCartPanel product={product} variant="bar" />
        </div>
      )}
    </main>
  );
}
