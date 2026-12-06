"use client";

import { useEffect, useRef, useState } from "react";

const A = "/images/nq/";
/** Desktop banners are wide (≈2.9:1); mobile ones are closer to 1.7:1. */
const SLIDES = [
  { d: "hero-d1", m: "hero-m1", alt: "نقشیران؛ فروشگاه تخصصی نقشه‌برداری، انتخاب حرفه‌ای‌ها", href: "#shop" },
  { d: "hero-d2", m: "hero-m2", alt: "نقشیران؛ تجهیزات نقشه‌برداری با بهترین کیفیت و قیمت", href: "#categories" },
  { d: "hero-d3", m: "b-total", alt: "دوربین‌های نقشه‌برداری با بهترین کیفیت و قیمت", href: "#shop" },
  { d: "hero-d4", m: "b-gnss", alt: "تجهیزات نقشه‌برداری با بالاترین کیفیت", href: "#special-offers" },
];

/** Digikala/Amazon-style image banner carousel: swipe, arrows, dots, auto-advance. */
export default function HeroSlider() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % SLIDES.length), 5500);
    return () => clearTimeout(t);
  }, [i, paused]);

  return (
    <section
      className="bn"
      aria-roledescription="carousel"
      aria-label="بنرهای نقشیران"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { startX.current = e.touches[0].clientX; setPaused(true); }}
      onTouchEnd={(e) => {
        if (startX.current !== null) {
          const dx = e.changedTouches[0].clientX - startX.current;
          if (Math.abs(dx) > 40) go(dx > 0 ? i + 1 : i - 1); // RTL: swipe right = next
        }
        startX.current = null; setPaused(false);
      }}
    >
      {SLIDES.map((s, n) => (
        <a key={s.d} href={s.href} className={`bn-slide ${n === i ? "is-on" : ""}`} aria-hidden={n !== i} tabIndex={n === i ? 0 : -1} aria-label={s.alt}>
          <picture>
            <source media="(min-width: 768px)" srcSet={`${A}${s.d}.webp`} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${A}${s.m}.webp`} alt={s.alt} loading={n === 0 ? "eager" : "lazy"} draggable={false} />
          </picture>
        </a>
      ))}
      <button type="button" className="bn-arrow bn-prev" onClick={() => go(i - 1)} aria-label="بنر قبلی"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></button>
      <button type="button" className="bn-arrow bn-next" onClick={() => go(i + 1)} aria-label="بنر بعدی"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg></button>
      <div className="bn-dots">
        {SLIDES.map((s, n) => <button key={s.d} type="button" aria-label={`بنر ${n + 1}`} onClick={() => setI(n)} className={`bn-dot ${n === i ? "is-on" : ""}`} />)}
      </div>
      <div className="bn-bar"><i key={`${i}-${paused}`} className={paused ? "" : "go"} /></div>
    </section>
  );
}
