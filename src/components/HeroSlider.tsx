"use client";

import { useEffect, useRef, useState } from "react";

const A = "/images/nq/";
/** Desktop banners are wide (≈2.9:1); mobile ones are closer to 1.7:1. */
const SLIDES = [
  { d: "navy", m: "b-gnss", alt: "نقشیران؛ مرجع تخصصی تجهیزات نقشه‌برداری مدرن", href: "#shop" },
  { d: "site", m: "b-total", alt: "تجهیزات نقشه‌برداری برای پروژه‌های حرفه‌ای", href: "#categories" },
  { d: "b-dark", m: "b-drone", alt: "نقشیران؛ همراه حرفه‌ای شما در تمامی پروژه‌ها", href: "#special-offers" },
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
      <button type="button" className="bn-arrow" style={{ right: 12 }} onClick={() => go(i - 1)} aria-label="بنر قبلی">›</button>
      <button type="button" className="bn-arrow" style={{ left: 12 }} onClick={() => go(i + 1)} aria-label="بنر بعدی">‹</button>
      <div className="bn-dots">
        {SLIDES.map((s, n) => <button key={s.d} type="button" aria-label={`بنر ${n + 1}`} onClick={() => setI(n)} className={`bn-dot ${n === i ? "is-on" : ""}`} />)}
      </div>
      <div className="bn-bar"><i key={`${i}-${paused}`} className={paused ? "" : "go"} /></div>
    </section>
  );
}
