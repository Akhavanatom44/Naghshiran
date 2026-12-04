"use client";

import { useMemo, useState } from "react";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import OffersCarousel from "@/components/OffersCarousel";
import OffersRail from "@/components/OffersRail";
import HeroSlider from "@/components/HeroSlider";
import DealSpotlight from "@/components/DealSpotlight";
import MyShelves from "@/components/MyShelves";
import { normalizeSearch } from "@/lib/search";
import { faNum, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const ALL = "همه محصولات";
type SortOrder = "featured" | "price-ascending" | "price-descending" | "discount";
const SORTS: [SortOrder, string][] = [["featured", "پیش‌فرض"], ["discount", "بیشترین تخفیف"], ["price-ascending", "ارزان‌ترین"], ["price-descending", "گران‌ترین"]];
const IMG = "/images/nq/";

/** Picks equipment art for a category by keyword so every tile has a fitting picture. */
function categoryArt(name: string) {
  const n = normalizeSearch(name);
  const has = (re: RegExp) => re.test(n);
  if (name === ALL) return "i-globe";
  if (has(/توتال|تئودولیت|تیودولیت|دوربین/)) return "p-totalstation";
  if (has(/gnss|gps|جیپیاس|گیرنده|ماهواره|ژئودز/)) return "p-gnss";
  if (has(/پهپاد|drone/)) return "p-drone";
  if (has(/ترازیاب|خطتراز|نیوو|rotary/)) return "p-rotary";
  if (has(/سهپایه|پایه|جالون|شاخص/)) return "p-tripod";
  if (has(/بیسیم|رادیو|کنترلر|دستی|ابزار/)) return "p-handheld";
  if (has(/کیف|باتری|شارژ|جعبه/)) return "i-case";
  if (has(/هدف|تارگت|متر|اندازهگیری|لیزری/)) return "i-target";
  if (has(/نرمافزار|نقشه/)) return "i-globe";
  return "i-compass";
}

const TRUST: [string, string, string][] = [
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.7 1.7 0 1 0 0-.01M17 19a1.7 1.7 0 1 0 0-.01", "ارسال به سراسر کشور", "پیک یا تحویل حضوری"],
  ["M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5", "ضمانت اصالت کالا", "خرید مطمئن و بی‌دغدغه"],
  ["M3 6h18v12H3zM3 10h18M7 15h3", "پرداخت با فیش واریزی", "تأیید سریع سفارش"],
  ["M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3zM20 19c0 1.5-2 2-5 2", "مشاوره تخصصی", "راهنمای انتخاب مدل مناسب"],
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
    return matches;
  }, [products, query, activeCategory, sortOrder, inStock]);

  const specialOffers = useMemo(
    () => products.filter((p) => (p.discountPercent ?? 0) > 0 && p.stock > 0).sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)),
    [products],
  );
  const spotlight = specialOffers[0];
  // The three biggest categories get their own swipeable shelf, like Amazon/Digikala.
  const shelves = useMemo(
    () => categories.map((c) => ({ c, items: products.filter((p) => p.category === c && p.stock > 0 && p.price > 0) })).filter((s) => s.items.length >= 4).sort((a, b) => b.items.length - a.items.length).slice(0, 3),
    [categories, products],
  );
  const pickCategory = (c: string) => {
    setActiveCategory(c);
    setQuery("");
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <div className="top-grid">
          <HeroSlider />
          {spotlight && <DealSpotlight product={spotlight} />}
        </div>

        <section id="categories" aria-label="دسته‌بندی تجهیزات" className="scroll-mt-28">
          <div className="cc-row">
            {[ALL, ...categories].map((c) => (
              <button key={c} type="button" onClick={() => pickCategory(c)} className={`cc ${activeCategory === c ? "is-active" : ""}`}>
                <i>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`${IMG}${categoryArt(c)}.webp`} alt="" loading="lazy" /></i>
                <span>{c}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="tr" aria-label="مزایای خرید از نقشیران">
          {TRUST.map(([path, title, sub]) => (
            <div key={title}>
              <span className="ic"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg></span>
              <span><b>{title}</b><small>{sub}</small></span>
            </div>
          ))}
        </section>

        {specialOffers.length > 0 && (
          <section id="special-offers" aria-labelledby="offers-title" className="ofr scroll-mt-28">
            <div className="sec-head">
              <h2 id="offers-title"><span className="dk-pulse" />تخفیف‌های ویژه</h2>
              <span className="ofr-count">{faNum(specialOffers.length)} کالا</span>
            </div>
            <OffersRail products={specialOffers} />
          </section>
        )}

        <section className="bn-trio" aria-label="معرفی گروه‌های محصول">
          {([["b-total", "توتال استیشن و دوربین نقشه‌برداری"], ["b-drone", "پهپاد و تکنولوژی روز"], ["b-map", "راهکارهای نوین نقشه‌برداری و مهندسی"]] as const).map(([img, alt]) => (
            <a key={img} href="#shop" className="bn-card" aria-label={alt}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}${img}.webp`} alt={alt} loading="lazy" />
            </a>
          ))}
        </section>

        {shelves.map(({ c, items }) => (
          <section key={c} className="panel" aria-label={c}>
            <div className="sec-head">
              <h2 className="nq-h">{c}</h2>
              <button type="button" className="nq-more" onClick={() => pickCategory(c)}>مشاهده همه ({faNum(countOf(c))}) ←</button>
            </div>
            <OffersCarousel products={items.slice(0, 12)} />
          </section>
        ))}

        <MyShelves products={products} />

        <section className="bn-pair" aria-label="پیشنهاد نقشیران">
          {([["navy", "تجهیزات مدرن نقشه‌برداری"], ["site", "تجهیزات برای پروژه‌های حرفه‌ای"]] as const).map(([img, alt]) => (
            <a key={img} href="#shop" className="bn-card" aria-label={alt}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${IMG}${img}.webp`} alt={alt} loading="lazy" />
            </a>
          ))}
        </section>

        <section id="shop" aria-labelledby="products-title" className="scroll-mt-28">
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
              <div className="sec-head">
                <h2 id="products-title" className="nq-h">{activeCategory}</h2>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)" }}>{faNum(visibleProducts.length)} کالا</span>
              </div>
              <div className="chips only-m" role="group" aria-label="دسته‌بندی">
                {[ALL, ...categories].map((c) => (
                  <button key={c} type="button" onClick={() => setActiveCategory(c)} className={`chip ${activeCategory === c ? "is-on" : ""}`}>{c}</button>
                ))}
              </div>
              <div className="tool">
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجوی نام، مدل یا کد محصول" aria-label="جست‌وجوی محصولات" className="dk-input" style={{ height: 42, borderRadius: 12 }} />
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
                  {visibleProducts.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="cta" aria-label="مشاوره خرید">
          <div>
            <p className="t">دستگاه مناسب پروژه‌تان را نمی‌دانید؟</p>
            <p className="s">کارشناسان نقشیران در اصفهان در انتخاب مدل، قیمت و موجودی کنار شما هستند.</p>
          </div>
          <a href={STORE_PHONE_TEL} dir="ltr">{STORE_PHONE_DISPLAY}</a>
        </section>

        <section className="band" aria-label="درباره نقشیران">
          <div style={{ position: "relative" }}>
            <h2>نقشیران؛ همراه حرفه‌ای شما در دنیای نقشه‌برداری</h2>
            <p>فروشگاه تخصصی تجهیزات نقشه‌برداری و ژئوماتیک در اصفهان. خرید امن با فیش واریزی، تأیید سریع سفارش و ارسال به سراسر کشور یا تحویل حضوری.</p>
          </div>
          <div className="st">
            {[[faNum(products.length), "کالا در فروشگاه"], [faNum(categories.length), "دسته‌بندی"], ["اصفهان", "تحویل حضوری"]].map(([n, l]) => (
              <div key={l}><b>{n}</b><small>{l}</small></div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
