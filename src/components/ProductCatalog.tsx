"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import OffersCarousel from "@/components/OffersCarousel";
import OffersRail from "@/components/OffersRail";
import HeroSlider from "@/components/HeroSlider";
import DealSpotlight from "@/components/DealSpotlight";
import MyShelves from "@/components/MyShelves";
import { ALL_CATEGORIES as ALL, categoryArt } from "@/lib/category-art";
import { faNum, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";
import { categoryRank, sortCategories } from "@/lib/category-order";
import { DEFAULT_CONFIG, type SiteConfig } from "@/lib/site-config";

type SortOrder = "featured" | "price-ascending" | "price-descending" | "discount";
const SORTS: [SortOrder, string][] = [["featured", "پیش‌فرض"], ["discount", "بیشترین تخفیف"], ["price-ascending", "ارزان‌ترین"], ["price-descending", "گران‌ترین"]];
const IMG = "/images/nq/";

const SERVICES: [string, string, string][] = [
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.7 1.7 0 1 0 0-.01M17 19a1.7 1.7 0 1 0 0-.01", "ارسال به سراسر کشور", "هماهنگی هزینه و زمان ارسال به شهر مقصد؛ تحویل حضوری در اصفهان"],
  ["M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5", "ضمانت اصالت کالا", "خرید مطمئن و بی‌دغدغه"],
  ["M3 6h18v12H3zM3 10h18M7 15h3", "پرداخت با فیش واریزی", "تأیید سریع توسط فروشگاه"],
  ["M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3zM20 19c0 1.5-2 2-5 2", "مشاوره تخصصی", "راهنمای انتخاب مدل مناسب"],
];

export default function ProductCatalog({ products, initialQuery = "", initialCategory = "", config = DEFAULT_CONFIG }: { products: ProductForCard[]; initialQuery?: string; initialCategory?: string; config?: SiteConfig }) {
  const categories = useMemo(
    () => sortCategories([...new Set(products.map((p) => p.category).filter((v): v is string => Boolean(v)))]),
    [products],
  );
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory && categories.includes(initialCategory) ? initialCategory : ALL);
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [inStock, setInStock] = useState(false);
  const [more, setMore] = useState({ sig: "", n: 20 });
  const countOf = (c: string) => (c === ALL ? products.length : products.filter((p) => p.category === c).length);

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
    return matches.sort((a, b) => categoryRank(a.category ?? "") - categoryRank(b.category ?? "") || Number(b.stock > 0) - Number(a.stock > 0) || a.code - b.code);
  }, [products, query, activeCategory, sortOrder, inStock]);

  const sig = `${query}|${activeCategory}|${sortOrder}|${inStock}`;
  const limit = more.sig === sig ? more.n : 16;
  const pageItems = visibleProducts.slice(0, limit);

  const specialOffers = useMemo(
    () => products.filter((p) => (p.discountPercent ?? 0) > 0 && p.stock > 0).sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)),
    [products],
  );
  const picked = config.spotlight.mode === "pick" ? products.find((p) => p.code === config.spotlight.code && p.stock > 0 && p.price > 0) : undefined;
  const spotlight = config.spotlight.mode === "off" ? undefined : picked ?? specialOffers[0];
  const shelves = useMemo(
    () => categories.map((c) => ({ c, items: products.filter((p) => p.category === c && p.stock > 0 && p.price > 0) })).filter((s) => s.items.length >= 4).slice(0, config.shelves.enabled ? config.shelves.count : 0),
    [categories, products, config.shelves.enabled, config.shelves.count],
  );
  const pickCategory = (c: string) => {
    setActiveCategory(c);
    setQuery("");
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="dk-page">
      <div className="wrap stack">
        <div className="top-grid">
          <HeroSlider slides={config.slides} />
          {spotlight && <DealSpotlight product={spotlight} />}
        </div>

        {specialOffers.length > 0 && config.rail.enabled && (
          <section id="special-offers" aria-labelledby="offers-title" className="ofr scroll-mt-36">
            <div className="sec-head">
              <h2 id="offers-title">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6z" /></svg>
                تخفیف‌های ویژه
              </h2>
              <span className="ofr-count">{faNum(specialOffers.length)} کالا</span>
            </div>
            <OffersRail products={specialOffers} speed={config.rail.speed} title={config.rail.title} />
          </section>
        )}

        <section className="svc" aria-label="مزایای خرید از نقشیران">
          {SERVICES.map(([path, title, sub]) => (
            <div key={title}>
              <span className="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg></span>
              <span><b>{title}</b><small>{sub}</small></span>
            </div>
          ))}
        </section>

        <section id="catalog-intro" className="store-intro" aria-label="معرفی فروشگاه">
          <h1>نقشیران؛ فروشگاه تخصصی تجهیزات نقشه‌برداری در اصفهان</h1>
          <p>خرید تجهیزات نقشه‌برداری، توتال استیشن، تئودولیت، ترازیاب، GPS و GNSS و متر لیزری؛ همراه با مشاهده مشخصات کالا و دریافت مشاوره پیش از خرید.</p>
        </section>

        <section id="categories" aria-labelledby="cats-title" className="panel scroll-mt-36">
          <div className="st"><h2 id="cats-title">دسته‌بندی تجهیزات</h2></div>
          <div className="cc-row">
            {[ALL, ...categories].map((c) => {
              const art = categoryArt(c);
              const tile = (
                <>
                  <i className={c === ALL ? "all" : ""}>
                    <span className="cc-img-window">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`${IMG}category-sheet.webp`}
                        alt={art.alt}
                        width={576}
                        height={432}
                        loading="lazy"
                        decoding="async"
                        className="cc-im"
                        style={{
                          position: "absolute",
                          width: "400%",
                          height: "300%",
                          maxWidth: "none",
                          left: `-${art.column * 100}%`,
                          top: `-${art.row * 100}%`,
                        }}
                      />
                    </span>
                  </i>
                  <span>{c}</span>
                </>
              );
              return c === ALL ? (
                <button key={c} type="button" onClick={() => pickCategory(c)} className={`cc ${activeCategory === c ? "is-active" : ""}`}>{tile}</button>
              ) : (
                <Link key={c} href={`/category/${encodeURIComponent(c)}`} className="cc" aria-label={`مشاهده همه ${c}`}>{tile}</Link>
              );
            })}
          </div>
        </section>

        <section id="shop" aria-labelledby="products-title" className="scroll-mt-36">
          <div className="shop">
            <aside className="side panel" aria-label="فیلترها">
              <h3>دسته‌بندی</h3>
              <div className="side-list">
                {[ALL, ...categories].map((c) => (
                  <button key={c} type="button" onClick={() => setActiveCategory(c)} className={`side-btn ${activeCategory === c ? "is-on" : ""}`}>
                    <span>{c}</span><small>{faNum(countOf(c))}</small>
                  </button>
                ))}
              </div>
              <h3>مرتب‌سازی</h3>
              <div className="side-list">
                {SORTS.map(([key, label]) => (
                  <button key={key} type="button" onClick={() => setSortOrder(key)} className={`side-btn ${sortOrder === key ? "is-on" : ""}`}>{label}</button>
                ))}
              </div>
              <label className="side-btn" style={{ cursor: "pointer", justifyContent: "flex-start", alignItems: "center" }}>
                <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} style={{ accentColor: "#ffb300", width: 16, height: 16 }} />فقط کالاهای موجود
              </label>
            </aside>

            <div className="panel">
              <div className="st"><h2 id="products-title">{activeCategory === ALL ? "همه محصولات" : activeCategory}</h2><span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)" }}>{faNum(visibleProducts.length)} کالا</span></div>
              <div className="chips only-m" role="group" aria-label="دسته‌بندی">
                {[ALL, ...categories].map((c) => (
                  <button key={c} type="button" onClick={() => setActiveCategory(c)} className={`chip ${activeCategory === c ? "is-on" : ""}`}>{c}</button>
                ))}
              </div>
              <div className="tool">
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجوی نام، مدل یا کد محصول" aria-label="جست‌وجوی محصولات" className="dk-input" />
                <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as SortOrder)} aria-label="مرتب‌سازی" className="only-m-tool">
                  {SORTS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                <label style={{ cursor: "pointer" }}><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} style={{ accentColor: "#ffb300", width: 16, height: 16 }} />فقط موجود</label>
              </div>
              {visibleProducts.length === 0 ? (
                <div style={{ padding: "44px 8px", textAlign: "center" }}>
                  <p style={{ fontWeight: 900, color: "var(--ink)" }}>محصولی با این مشخصات پیدا نشد</p>
                  <p style={{ marginTop: 8, fontSize: 13, color: "var(--muted)" }}>عبارت جست‌وجو را تغییر دهید یا تماس بگیرید: <a href={STORE_PHONE_TEL} dir="ltr" style={{ fontWeight: 800, color: "var(--brand-ink)" }}>{STORE_PHONE_DISPLAY}</a></p>
                  <button onClick={() => { setQuery(""); setActiveCategory(ALL); setInStock(false); }} className="pc-btn" style={{ width: "auto", margin: "18px auto 0", paddingInline: 26 }}>نمایش همه محصولات</button>
                </div>
              ) : (
                <div className="pgrid">
                  {pageItems.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                </div>
              )}
              {visibleProducts.length > limit && (
                <div className="more-row more-actions">
                  <button type="button" className="pc-btn" onClick={() => setMore({ sig, n: limit + 20 })}>نمایش {faNum(Math.min(20, visibleProducts.length - limit))} محصول دیگر</button>
                  <button type="button" className="pc-btn pc-btn-secondary" onClick={() => setMore({ sig, n: visibleProducts.length })}>نمایش تمامی محصولات ({faNum(visibleProducts.length)})</button>
                </div>
              )}
            </div>
          </div>
        </section>

        {config.promos.wide && <a href="#shop" className="promo promo-wide" aria-label="نقشیران؛ فروشگاه تجهیزات نقشه‌برداری">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${IMG}promo-wide.webp`} alt="نقشیران؛ فروشگاه تجهیزات نقشه‌برداری، کیفیت بالا، قیمت مناسب، پشتیبانی حرفه‌ای" loading="lazy" />
        </a>}

        <MyShelves products={products} showRecent={false} />

        {shelves.map(({ c, items }) => (
          <section key={c} className="panel cv" aria-label={c}>
            <div className="st"><h2>{c}</h2><button type="button" className="nq-more" onClick={() => pickCategory(c)}>مشاهده همه ({faNum(countOf(c))}) ←</button></div>
            <OffersCarousel products={items.slice(0, 8)} />
          </section>
        ))}

        {config.promos.pair && <section className="promo-pair cv" aria-label="پیشنهادهای نقشیران">
          <a href="#shop" className="promo" aria-label="متر لیزری، دقت در هر اندازه‌گیری">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`${IMG}promo-laser.webp`} alt="متر لیزری؛ دقت در هر اندازه‌گیری" loading="lazy" /></a>
          <a href="#shop" className="promo" aria-label="با نقشیران دقیق‌تر اندازه بگیرید">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`${IMG}promo-field.webp`} alt="با نقشیران دقیق‌تر اندازه بگیرید" loading="lazy" /></a>
        </section>}

        <section className="cta cv" aria-label="مشاوره خرید">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cta-bg" src={`${IMG}hero-golden.webp`} alt="" loading="lazy" decoding="async" width={1800} height={600} />
          <div className="cta-in">
            <p className="t">دستگاه مناسب پروژه‌تان را نمی‌دانید؟</p>
            <p className="s">کارشناسان نقشیران در اصفهان در انتخاب مدل، قیمت و موجودی کنار شما هستند.</p>
            <a href={STORE_PHONE_TEL} dir="ltr">{STORE_PHONE_DISPLAY}</a>
          </div>
        </section>

        <section className="band cv" aria-label="درباره نقشیران">
          <div style={{ position: "relative", zIndex: 1 }}>
            <h2>نقشیران؛ همراه حرفه‌ای شما در دنیای نقشه‌برداری</h2>
            <p>فروشگاه تخصصی تجهیزات نقشه‌برداری و ژئوماتیک در اصفهان. خرید امن با فیش واریزی، تأیید سریع سفارش و ارسال به سراسر کشور یا تحویل حضوری.</p>
          </div>
          <div className="st-grid">
            {[[faNum(products.length), "کالا در فروشگاه"], [faNum(categories.length), "دسته‌بندی"], ["اصفهان", "تحویل حضوری"]].map(([n, l]) => (
              <div key={l}><b>{n}</b><small>{l}</small></div>
            ))}
          </div>
        </section>

        <MyShelves products={products} showFavorites={false} showRecent />
      </div>
    </main>
  );
}
