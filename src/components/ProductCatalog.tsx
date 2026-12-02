"use client";

import { useMemo, useState } from "react";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import OffersCarousel from "@/components/OffersCarousel";
import OffersRail from "@/components/OffersRail";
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
const IMG = "/images/nq/";

/** Picks an illustration for a category by keyword so every tile has fitting equipment art. */
function categoryArt(name: string) {
  const n = normalizeSearch(name);
  const has = (re: RegExp) => re.test(n);
  if (name === ALL) return "i-target";
  if (has(/توتال|total|دوربین|تئودولیت|تیودولیت/)) return "p-totalstation";
  if (has(/gnss|gps|جی.?پی.?اس|گیرنده|ماهواره|ژئودز/)) return "p-gnss";
  if (has(/پهپاد|drone|هوایی/)) return "p-drone";
  if (has(/نیوو|تراز|لیزر|متر|rotary/)) return "p-rotary";
  if (has(/سهپایه|سه‌پایه|پایه|منشور|شاخص|بازتاب|جانبی|لوازم/)) return "p-tripod";
  if (has(/دستی|کنترلر|handheld|کالکتور/)) return "p-handheld";
  if (has(/کیف|جعبه|باتری|شارژ/)) return "i-case";
  if (has(/نرمافزار|نرم‌افزار|software|نقشه/)) return "i-globe";
  return "i-compass";
}

const TRUST: [string, string, string, string][] = [
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.7 1.7 0 1 0 0-.01M17 19a1.7 1.7 0 1 0 0-.01", "ارسال سریع", "پیک و ارسال به سراسر کشور", "truck"],
  ["M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5", "ضمانت اصالت کالا", "خرید مطمئن و بدون نگرانی", "shield"],
  ["M3 6h18v12H3zM3 10h18M7 15h3", "پرداخت امن با فیش", "تأیید سریع توسط ادمین", "card"],
  ["M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3zM20 19c0 1.5-2 2-5 2", "مشاوره تخصصی", "راهنمایی انتخاب مدل مناسب", "headset"],
];

export default function ProductCatalog({ products, initialQuery = "" }: { products: ProductForCard[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [inStock, setInStock] = useState(false);

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter((v): v is string => Boolean(v)))],
    [products],
  );
  const countOf = (c: string) => products.filter((p) => p.category === c).length;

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
  const newest = useMemo(() => [...products].filter((p) => p.stock > 0 && p.price > 0).sort((a, b) => b.id - a.id).slice(0, 10), [products]);
  const bestSavings = specialOffers[0]?.discountPercent ?? 0;
  const pickCategory = (c: string) => {
    setActiveCategory(c);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="dk-page">
      <div className="mx-auto max-w-7xl space-y-7 px-3 pb-24 pt-4 sm:space-y-9 sm:px-6 sm:pt-6">
        <HeroSlider bestSavings={bestSavings} hasOffers={specialOffers.length > 0} />

        <section className="nq-trust" aria-label="مزایای خرید از نقشیران">
          {TRUST.map(([path, title, sub]) => (
            <div key={title}>
              <span className="ic"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg></span>
              <span><b>{title}</b><small>{sub}</small></span>
            </div>
          ))}
        </section>

        <section id="categories" aria-labelledby="cats-title" className="scroll-mt-28 dk-reveal">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="cats-title" className="nq-h">دسته‌بندی تجهیزات</h2>
            <button type="button" onClick={() => pickCategory(ALL)} className="nq-more">همه محصولات ←</button>
          </div>
          <div className="nq-cats">
            {[ALL, ...categories].map((c) => (
              <button key={c} type="button" onClick={() => pickCategory(c)} aria-pressed={activeCategory === c} className={`nq-cat ${activeCategory === c ? "is-active" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${IMG}${categoryArt(c)}.webp`} alt="" loading="lazy" />
                <span className="line-clamp-2">{c}</span>
                <small>{c === ALL ? `${faNum(products.length)} کالا` : `${faNum(countOf(c))} کالا`}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="nq-promos dk-reveal" aria-label="معرفی گروه‌های محصول">
          {([["b-total", "توتال استیشن و دوربین نقشه‌برداری"], ["b-drone", "پهپاد و تکنولوژی روز"], ["b-gnss", "گیرنده‌های GNSS و GPS"]] as const).map(([img, alt]) => (
            <a key={img} href="#shop" className="nq-promo" aria-label={alt}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}${img}.webp`} alt={alt} loading="lazy" />
            </a>
          ))}
        </section>

        {specialOffers.length > 0 && (
          <section id="special-offers" aria-labelledby="offers-title" className="nq-offers nq-dark scroll-mt-28">
            <div className="mb-3 flex items-center justify-between gap-3 px-4 sm:px-6">
              <h2 id="offers-title" className="flex items-center gap-2.5 text-lg font-black text-white sm:text-2xl"><span className="dk-pulse" />تخفیف‌های ویژه</h2>
              <span className="rounded-full bg-[var(--brand)] px-3 py-1 text-xs font-black text-[#0b1730]">{faNum(specialOffers.length)} کالا</span>
            </div>
            <OffersRail products={specialOffers} />
          </section>
        )}

        {products.length > 8 && newest.length > 3 && (
          <section aria-labelledby="new-title" className="dk-panel dk-reveal">
            <h2 id="new-title" className="nq-h mb-4">جدیدترین محصولات</h2>
            <OffersCarousel products={newest} />
          </section>
        )}

        <section className="dk-cta dk-reveal" aria-label="مشاوره خرید">
          <div>
            <p className="text-lg font-black sm:text-2xl">دستگاه مناسب پروژه‌تان را نمی‌دانید؟</p>
            <p className="mt-1.5 text-xs leading-6 opacity-80 sm:text-sm">کارشناسان نقشیران در اصفهان در انتخاب مدل، قیمت و موجودی کنار شما هستند.</p>
          </div>
          <a href={STORE_PHONE_TEL} dir="ltr" className="dk-btn dk-btn-white !w-auto px-8 !py-3.5 !text-sm">{STORE_PHONE_DISPLAY}</a>
        </section>

        <section id="shop" aria-labelledby="products-title" className="dk-panel scroll-mt-28">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="products-title" className="nq-h">{activeCategory}</h2>
            <span className="text-xs font-bold text-[var(--muted)]">{faNum(visibleProducts.length)} از {faNum(products.length)} کالا</span>
          </div>
          <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_auto]">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجوی نام، مدل یا کد محصول" aria-label="جست‌وجوی محصولات" className="dk-input" />
            <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs font-bold text-[var(--ink)]">
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="h-4 w-4 accent-amber-500" />فقط کالاهای موجود
            </label>
          </div>
          <div className="mb-5 flex items-center gap-2 overflow-x-auto border-b border-[var(--border)] pb-2 text-xs" role="group" aria-label="مرتب‌سازی">
            <span className="shrink-0 font-black text-[var(--muted)]">مرتب‌سازی:</span>
            {SORTS.map(([key, label]) => (
              <button key={key} type="button" onClick={() => setSortOrder(key)} aria-pressed={sortOrder === key} className={`shrink-0 rounded-lg px-3 py-1.5 font-bold transition ${sortOrder === key ? "bg-[var(--brand)] text-[#0b1730]" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>{label}</button>
            ))}
          </div>
          {visibleProducts.length === 0 ? (
            <div className="py-14 text-center">
              <p className="font-black text-[var(--ink)]">محصولی با این مشخصات پیدا نشد</p>
              <p className="mt-2 text-sm text-[var(--muted)]">عبارت جست‌وجو یا دسته‌بندی را تغییر دهید یا تماس بگیرید: <a href={STORE_PHONE_TEL} dir="ltr" className="font-bold text-[var(--brand-ink)]">{STORE_PHONE_DISPLAY}</a></p>
              <button onClick={() => { setQuery(""); setActiveCategory(ALL); setInStock(false); }} className="dk-btn dk-btn-red mx-auto mt-5 !w-auto px-6">نمایش همه محصولات</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4 xl:grid-cols-5">
              {visibleProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
        </section>

        <section className="nq-band nq-dark dk-reveal" aria-label="درباره نقشیران">
          <div className="relative z-10 grid items-center gap-5 md:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="text-xl font-black text-white sm:text-2xl">نقشیران؛ همراه حرفه‌ای شما در دنیای نقشه‌برداری</h2>
              <p className="mt-3 text-sm leading-8 text-white/70">فروشگاه تخصصی تجهیزات نقشه‌برداری و ژئوماتیک در اصفهان. خرید امن با فیش واریزی، تأیید سریع سفارش و ارسال به سراسر کشور یا تحویل حضوری.</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[[faNum(products.length), "کالا در فروشگاه"], [faNum(categories.length), "دسته‌بندی"], ["اصفهان", "تحویل حضوری"]].map(([n, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/5 px-2 py-3"><b className="block text-2xl font-black text-[var(--brand)]">{n}</b><small className="text-[10px] leading-4 text-white/60">{l}</small></div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
