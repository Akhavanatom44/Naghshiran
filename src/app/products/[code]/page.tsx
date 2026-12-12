import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { presentProduct } from "@/lib/product-pricing";
import { displayCode, faNum, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import AddToCartPanel from "@/components/AddToCartPanel";
import ProductGallery from "@/components/ProductGallery";
import FavoriteButton from "@/components/FavoriteButton";
import TrackView from "@/components/TrackView";
import OffersCarousel from "@/components/OffersCarousel";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ code: string }> };

async function load(code: number): Promise<{ product: ProductForCard; related: ProductForCard[] } | null> {
  try {
    const db = await getDb();
    const rows = await db.select().from(products).where(eq(products.isActive, true));
    const row = rows.find((r) => r.code === code);
    if (!row) return null;
    const shape = (r: (typeof rows)[number]): ProductForCard =>
      presentProduct({ id: r.id, code: r.code, name: r.name, description: r.description, price: r.price, imageUrl: r.imageUrl, stock: r.stock, category: r.category, discountPercent: r.discountPercent });
    return { product: shape(row), related: rows.filter((r) => r.category === row.category && r.id !== row.id && r.stock > 0).slice(0, 10).map(shape) };
  } catch {
    const item = CATALOG_PRODUCTS.find((p) => p.code === code);
    if (!item) return null;
    return { product: presentProduct({ ...item, canPurchase: false }), related: [] };
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = Number((await params).code);
  const data = Number.isSafeInteger(code) ? await load(code) : null;
  if (!data) return { title: "محصول پیدا نشد | نقشیران" };
  return { title: `${data.product.name} | نقشیران`, description: data.product.description.slice(0, 160) };
}

const TRUST: [string, string][] = [
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.7 1.7 0 1 0 0-.01M17 19a1.7 1.7 0 1 0 0-.01", "ارسال با پیک (با پیش‌پرداخت) یا تحویل حضوری در اصفهان"],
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
  const extra = product.code < 200 ? [`/images/products/${sku}_side.jpg`, `/images/products/${sku}_box.jpg`] : [];
  const specs = product.description.replace(/^کد محصول:[^—]*—\s*/, "").split(/\s*\|\s*|\n+/).map((s) => s.trim()).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description, sku, category: product.category,
    ...(onRequest ? {} : { offers: { "@type": "Offer", priceCurrency: "IRR", price: product.price * 10, availability: out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" } }),
  };

  return (
    <main className="dk-page pdp-page">
      <div className="nq-wrap nq-main">
        <TrackView code={product.code} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <nav aria-label="مسیر" className="crumbs">
          <Link href="/">فروشگاه</Link><span>›</span>
          <Link href={`/?q=${encodeURIComponent(product.category ?? "")}#shop`}>{product.category}</Link><span>›</span>
          <span className="cur">{product.name}</span>
        </nav>

        <section className="pdp">
          <div className="pdp-media panel">
            {hasDiscount && <span className="pc-tag lg">{faNum(product.discountPercent!)}٪ تخفیف</span>}
            {out && <span className="pc-tag off lg">ناموجود</span>}
            <FavoriteButton code={product.code} name={product.name} className="lg" />
            <ProductGallery code={product.code} name={product.name} imageUrl={product.imageUrl} extra={extra} />
          </div>

          <div className="pdp-info panel">
            <div>
              <p className="pdp-meta">{product.category} · کد کالا {sku}</p>
              <h1>{product.name}</h1>
            </div>
            <div className="pdp-price">
              {onRequest ? (
                <p className="now">قیمت این کالا استعلامی است</p>
              ) : (
                <>
                  {hasDiscount && <p className="old"><del>{faNum(product.originalPrice!)}</del><span className="save">{faNum(product.originalPrice! - product.price)} تومان سود شما</span></p>}
                  <p className="now">{faNum(product.price)}<small>تومان</small></p>
                </>
              )}
              <p className={`pdp-stock ${out ? "out" : product.stock <= 3 ? "low" : ""}`}>
                <i />{out ? "ناموجود" : product.stock <= 3 ? `تنها ${faNum(product.stock)} عدد در انبار باقی مانده` : "موجود در انبار"}
              </p>
            </div>
            {onRequest ? (
              <a href={STORE_PHONE_TEL} className="pc-btn big">تماس برای استعلام قیمت: <span dir="ltr">{STORE_PHONE_DISPLAY}</span></a>
            ) : (
              <AddToCartPanel product={product} />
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
        </section>

        <section className="panel">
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
