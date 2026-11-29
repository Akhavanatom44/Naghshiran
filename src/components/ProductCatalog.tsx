"use client";

import { useMemo, useState } from "react";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import OffersCarousel from "@/components/OffersCarousel";
import HeroSlider from "@/components/HeroSlider";
import { faNum, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

function normalizeSearch(value: string) {
  return value
    .toLocaleLowerCase("fa")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[ةۀ]/g, "ه")
    // Half-spaces are optional in search: "نقشه‌برداری" and "نقشهبرداری" match.
    .replace(/\u200c/g, "");
}

const ALL = "کلیه محصولات";
type SortOrder = "featured" | "price-ascending" | "price-descending" | "discount";
const SORTS: [SortOrder, string][] = [["featured", "پیش‌فرض"], ["discount", "بیشترین تخفیف"], ["price-ascending", "ارزان‌ترین"], ["price-descending", "گران‌ترین"]];
const TRUST = [["🚚", "ارسال سریع با پیک"], ["✅", "ضمانت اصالت کالا"], ["🧾", "پرداخت امن با فیش"], ["📞", "پشتیبانی تلفنی"]];

export default function ProductCatalog({ products, initialQuery = "" }: { products: ProductForCard[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [inStock, setInStock] = useState(false);

  const categories = useMemo(
    () => [ALL, ...new Set(products.map((p) => p.category).filter((v): v is string => Boolean(v)))],
    [products],
  );

  const visibleProducts = useMemo(() => {
    const q = normalizeSearch(query.trim());
    const matches = products.filter(
      (p) =>
        (activeCategory === ALL || p.category === activeCategory) &&
        (!inStock || p.stock > 0) &&
        normalizeSearch(`${p.name} ${p.description} ${p.code} ${p.category ?? ""}`).includes(q),
    );
    if (sortOrder === "price-ascending") return matches.sort((a, b) => a.price - b.price);
    if (sortOrder === "price-descending") return matches.sort((a, b) => b.price - a.price);
    if (sortOrder === "discount") return matches.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    return matches;
  }, [products, query, activeCategory, sortOrder, inStock]);

  const specialOffers = useMemo(
    () => products.filter((p) => (p.discountPercent ?? 0) > 0 && p.stock > 0).sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)),
    [products],
  );
  const bestSavings = specialOffers[0]?.discountPercent ?? 0;

  return (
    <main className="dk-page">
      <div className="mx-auto max-w-7xl space-y-5 px-3 pb-24 pt-4 sm:px-6 sm:pt-6">
        <HeroSlider bestSavings={bestSavings} hasOffers={specialOffers.length > 0} />

        <section className="dk-trust" aria-label="مزایای خرید از نقشیران">
          {TRUST.map(([icon, text]) => (
            <div key={text} className="flex items-center justify-center gap-2 text-[11px] font-bold text-slate-600 sm:text-xs"><span className="text-lg">{icon}</span>{text}</div>
          ))}
        </section>

        <div className="dk-chips" aria-label="دسته‌بندی محصولات">
          {categories.map((c) => (
            <button key={c} type="button" onClick={() => { setActiveCategory(c); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }} aria-pressed={activeCategory === c} className={`dk-chip ${activeCategory === c ? "is-active" : ""}`}>{c}</button>
          ))}
        </div>

        {specialOffers.length > 0 && (
          <section id="special-offers" aria-labelledby="offers-title" className="dk-offers scroll-mt-24">
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <h2 id="offers-title" className="flex items-center gap-2 text-lg font-black text-white sm:text-2xl"><span className="dk-pulse" />تخفیف‌های ویژه</h2>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white">{faNum(specialOffers.length)} کالا</span>
            </div>
            <OffersCarousel products={specialOffers} />
          </section>
        )}

        <section id="shop" aria-labelledby="products-title" className="dk-panel scroll-mt-20">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="products-title" className="text-lg font-black text-slate-900 sm:text-xl">{activeCategory}</h2>
            <span className="text-xs font-bold text-slate-500">{faNum(visibleProducts.length)} از {faNum(products.length)} کالا</span>
          </div>
          <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto]">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجوی نام، مدل یا کد محصول" aria-label="جست‌وجوی محصولات" className="dk-input" />
            <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="h-4 w-4 accent-rose-600" />فقط کالاهای موجود
            </label>
          </div>
          <div className="mb-4 flex items-center gap-2 overflow-x-auto border-b border-slate-200 pb-2 text-xs" role="group" aria-label="مرتب‌سازی">
            <span className="shrink-0 font-black text-slate-500">مرتب‌سازی:</span>
            {SORTS.map(([key, label]) => (
              <button key={key} type="button" onClick={() => setSortOrder(key)} aria-pressed={sortOrder === key} className={`shrink-0 rounded-lg px-3 py-1.5 font-bold ${sortOrder === key ? "bg-rose-50 text-rose-600" : "text-slate-500 hover:text-slate-800"}`}>{label}</button>
            ))}
          </div>
          {visibleProducts.length === 0 ? (
            <div className="py-14 text-center">
              <p className="font-black text-slate-800">محصولی با این مشخصات پیدا نشد</p>
              <p className="mt-2 text-sm text-slate-500">عبارت جست‌وجو یا دسته‌بندی را تغییر دهید یا با ما تماس بگیرید: <a href={STORE_PHONE_TEL} dir="ltr" className="font-bold text-rose-600">{STORE_PHONE_DISPLAY}</a></p>
              <button onClick={() => { setQuery(""); setActiveCategory(ALL); setInStock(false); }} className="dk-btn dk-btn-red mx-auto mt-5 !w-auto px-6">نمایش همه محصولات</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
              {visibleProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
