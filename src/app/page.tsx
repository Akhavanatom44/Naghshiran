import { presentProduct } from "@/lib/product-pricing";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import ProductCatalog from "@/components/ProductCatalog";
import type { ProductForCard } from "@/components/ProductCard";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";
import { getSiteConfig } from "@/lib/site-config-server";
import { getSiteUrl } from "@/lib/site-url";
import type { Metadata } from "next";
import { STORE_ADDRESS as ADDRESS } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }): Promise<Metadata> {
  const { q, cat } = await searchParams;
  // Search / filter variants of the home page should not compete with the main page in Google.
  return { alternates: { canonical: "/" }, ...(q || cat ? { robots: { index: false, follow: true } } : {}) };
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const { q, cat } = await searchParams;
  const config = await getSiteConfig();
  const site = await getSiteUrl();
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": ["Store", "LocalBusiness"],
      name: "نقشیران",
      description: "فروشگاه تخصصی تجهیزات نقشه‌برداری و ژئوماتیک در اصفهان",
      url: site,
      logo: `${site}/images/nq/login-totalstation.png`,
      image: `${site}/images/nq/og.jpg`,
      telephone: "+989131147897",
      address: { "@type": "PostalAddress", streetAddress: ADDRESS.replace(/^اصفهان[،,]\s*/, ""), addressLocality: "اصفهان", addressRegion: "اصفهان", addressCountry: "IR" },
      areaServed: { "@type": "Country", name: "Iran" },
      sameAs: ["https://neshan.org/maps/places/2f8ec7a8219f1a8d776216c6d7b05004"],
      priceRange: "$$",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "نقشیران",
      url: site,
      inLanguage: "fa-IR",
      potentialAction: { "@type": "SearchAction", target: `${site}/?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ];
  let items: ProductForCard[] = [];
  let databaseAvailable = true;
  let databaseIsEmpty = false;

  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.code));

    if (rows.length === 0) {
      databaseIsEmpty = true;
      items = [];
    } else {
      items = rows.map((product) => presentProduct({
        id: product.id,
        code: product.code,
        name: product.name,
        description: product.description,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
        category: product.category,
        discountPercent: product.discountPercent,
      }));
    }
  } catch (error) {
    databaseAvailable = false;
    console.warn("[home] D1 database unavailable; showing the built-in catalog", error);
    items = CATALOG_PRODUCTS.map((product) => presentProduct({ ...product, canPurchase: false }));
  }

  return (
    <>
      {(!databaseAvailable || databaseIsEmpty) && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="rounded-2xl border border-amber-400/25 bg-amber-400/5 px-4 py-3 text-xs leading-6 text-amber-100/90">
            {databaseAvailable
              ? "فهرست محصولات نمایش داده می‌شود؛ برای فعال‌شدن ثبت سفارش، کاتالوگ باید با دستور npm run db:seed در پایگاه داده ثبت شود."
              : "فهرست محصولات برای مشاهده در دسترس است؛ ثبت‌نام و سفارش پس از تنظیم اتصال پایگاه داده‌ی فروشگاه فعال می‌شود."}
            <a href={STORE_PHONE_TEL} className="mr-2 font-black text-amber-300 underline underline-offset-4" dir="ltr">
              {STORE_PHONE_DISPLAY}
            </a>
          </div>
        </div>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductCatalog key={`${q ?? ""}|${cat ?? ""}`} products={items} initialQuery={(q ?? "").slice(0, 100)} initialCategory={(cat ?? "").slice(0, 60)} config={config} />
    </>
  );
}
