"use client";

import { useEffect, useState } from "react";
import { faNum } from "@/lib/format";

/** Auto-rotating hero banners (fade), with dots; pauses on hover. */
export default function HeroSlider({ bestSavings, hasOffers }: { bestSavings: number; hasOffers: boolean }) {
  const slides = [
    { tag: "نقشیران؛ فروشگاه تخصصی نقشه‌برداری", title: "تجهیزات حرفه‌ای نقشه‌برداری با ضمانت اصالت", cta: "مشاهده محصولات", href: "#shop", bg: "linear-gradient(120deg,#ef394e,#d6203a 55%,#a4102a)" },
    ...(hasOffers ? [{ tag: "فرصت خرید اقتصادی", title: bestSavings ? `تخفیف ویژه تا ${faNum(bestSavings)}٪ روی کالاهای منتخب` : "تخفیف‌های ویژه نقشیران", cta: "دیدن تخفیف‌ها", href: "#special-offers", bg: "linear-gradient(120deg,#5b3df5,#3a2bc4 55%,#23175f)" }] : []),
    { tag: "پرداخت امن، تحویل مطمئن", title: "ارسال با پیک یا تحویل حضوری در اصفهان", cta: "همین حالا سفارش بده", href: "#shop", bg: "linear-gradient(120deg,#0f9f8a,#0b7a6e 55%,#064a43)" },
  ];
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [hover, slides.length]);

  return (
    <section className="dk-hero-wrap" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-roledescription="carousel" aria-label="بنرهای فروشگاه">
      {slides.map((s, n) => (
        <div key={s.title} className={`dk-hero dk-slide ${n === i ? "is-on" : ""}`} style={{ background: s.bg }} aria-hidden={n !== i}>
          <div className="relative z-10 max-w-xl">
            <p className="text-xs font-bold text-white/80">{s.tag}</p>
            <h1 className="mt-2 text-2xl font-black leading-[1.6] text-white sm:text-4xl">{s.title}</h1>
            <a href={s.href} tabIndex={n === i ? 0 : -1} className="dk-btn dk-btn-white mt-5 !w-auto px-7">{s.cta}</a>
          </div>
          <span className="dk-hero-orb" aria-hidden="true" />
        </div>
      ))}
      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
        {slides.map((s, n) => (
          <button key={s.title} type="button" aria-label={`اسلاید ${n + 1}`} onClick={() => setI(n)} className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-[#fff]" : "w-2 bg-[#fff]/50"}`} />
        ))}
      </div>
    </section>
  );
}
