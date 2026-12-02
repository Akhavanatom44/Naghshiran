import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { presentProduct } from "@/lib/product-pricing";
import { faNum, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";
import ProductImage from "@/components/ProductImage";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import AddToCartPanel from "@/components/AddToCartPanel";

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
    return { product: shape(row), related: rows.filter((r) => r.category === row.category && r.id !== row.id && r.stock > 0).slice(0, 4).map(shape) };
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

export default async function ProductPage({ params }: Props) {
  const code = Number((await params).code);
  const data = Number.isSafeInteger(code) && code > 0 ? await load(code) : null;
  if (!data) notFound();
  const { product, related } = data;
  const onRequest = product.price <= 0;
  const out = product.stock <= 0;
  const hasDiscount = !out && Boolean(product.discountPercent) && Boolean(product.originalPrice);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description, sku: String(product.code), category: product.category,
    ...(onRequest ? {} : { offers: { "@type": "Offer", priceCurrency: "IRR", price: product.price * 10, availability: out ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" } }),
  };

  return (
    <main className="dk-page">
      <div className="mx-auto max-w-7xl space-y-5 px-3 pb-24 pt-4 sm:px-6 sm:pt-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <nav aria-label="مسیر" className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[var(--muted)]">
          <Link href="/" className="hover:text-[var(--brand-ink)]">فروشگاه</Link><span>›</span>
          <Link href={`/?q=${encodeURIComponent(product.category ?? "")}#shop`} className="hover:text-[var(--brand-ink)]">{product.category}</Link><span>›</span>
          <span className="truncate text-[var(--ink)]">{product.name}</span>
        </nav>

        <section className="dk-panel grid gap-6 md:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl bg-[#fff]">
            {hasDiscount && <span className="dk-badge !text-sm">{faNum(product.discountPercent!)}٪ تخفیف</span>}
            <ProductImage code={product.code} name={product.name} imageUrl={product.imageUrl} loading="eager" width={800} height={800} className="aspect-square w-full object-contain p-6" />
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-[var(--muted)]">{product.category} · کد کالا {faNum(product.code)}</p>
              <h1 className="mt-1 text-xl font-black leading-8 text-[var(--ink)] sm:text-2xl">{product.name}</h1>
            </div>
            <div className="rounded-2xl bg-[var(--surface-2)] p-4" dir="rtl">
              {onRequest ? (
                <p className="font-black text-[var(--ink)]">قیمت این کالا استعلامی است</p>
              ) : (
                <>
                  {hasDiscount && <p className="text-sm text-[var(--muted)]"><del>{faNum(product.originalPrice!)}</del> تومان <span className="mr-2 font-black text-emerald-600">{faNum(product.originalPrice! - product.price)} تومان سود شما</span></p>}
                  <p className="text-2xl font-black text-[var(--ink)]">{faNum(product.price)} <small className="text-sm font-bold text-[var(--muted)]">تومان</small></p>
                </>
              )}
              <p className={`mt-2 text-xs font-bold ${out ? "text-rose-500" : product.stock <= 3 ? "text-rose-500" : "text-emerald-600"}`}>
                {out ? "ناموجود" : product.stock <= 3 ? `تنها ${faNum(product.stock)} عدد در انبار باقی مانده` : "موجود در انبار"}
              </p>
            </div>
            {onRequest ? (
              <a href={STORE_PHONE_TEL} className="dk-btn dk-btn-red !py-3.5 !text-base">تماس برای استعلام قیمت: <span dir="ltr">{STORE_PHONE_DISPLAY}</span></a>
            ) : (
              <AddToCartPanel product={product} />
            )}
            <ul className="space-y-2 text-xs font-bold text-[var(--muted)]">
              <li>🚚 ارسال با پیک (با پیش‌پرداخت) یا تحویل حضوری در اصفهان</li>
              <li>🧾 پرداخت با فیش واریزی؛ سفارش پس از تأیید فروشگاه نهایی می‌شود</li>
              <li>✅ ضمانت اصالت کالا و پشتیبانی تلفنی نقشیران</li>
            </ul>
          </div>
        </section>

        <section className="dk-panel">
          <h2 className="mb-3 text-lg font-black text-[var(--ink)]">توضیحات محصول</h2>
          <p className="whitespace-pre-line text-sm leading-8 text-[var(--ink)]">{product.description || "توضیحاتی ثبت نشده است."}</p>
        </section>

        {related.length > 0 && (
          <section className="dk-panel dk-reveal">
            <h2 className="mb-3 text-lg font-black text-[var(--ink)]">محصولات مرتبط</h2>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">{related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
          </section>
        )}
      </div>
    </main>
  );
}
