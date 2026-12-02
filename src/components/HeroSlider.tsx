"use client";

import { useEffect, useState } from "react";
import { faNum, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

type Sat = { img: string; style: React.CSSProperties; delay?: string };
const A = "/images/nq/";
const DUR = 6500;

/** Survey-style hero: contour-line backdrop, floating equipment cut-outs, progress bar. */
export default function HeroSlider({ bestSavings, hasOffers }: { bestSavings: number; hasOffers: boolean }) {
  const slides: { chip: string; title: string; accent: string; text: string; cta: string; href: string; main: string; sats: Sat[] }[] = [
    { chip: "مرجع تخصصی تجهیزات نقشه‌برداری", title: "دقت بیشتر،", accent: "نقشه‌ای دقیق‌تر", text: "توتال استیشن، تراز، GNSS و لوازم جانبی با ضمانت اصالت کالا و مشاوره تخصصی.", cta: "مشاهده محصولات", href: "#shop", main: "p-totalstation",
      sats: [{ img: "i-compass", style: { top: "4%", right: "6%", width: 74 } }, { img: "i-target", style: { bottom: "8%", left: "6%", width: 70 }, delay: "-2s" }, { img: "p-tripod", style: { bottom: "0%", right: "2%", width: 90 }, delay: "-4s" }] },
    { chip: "گیرنده‌های GNSS و GPS", title: "موقعیت‌یابی دقیق", accent: "در هر پروژه", text: "از پروژه‌های عمرانی تا نقشه‌برداری دقیق زمین؛ تجهیزات مناسب کار شما را اینجا پیدا کنید.", cta: "دیدن گیرنده‌ها", href: "#shop", main: "p-gnss",
      sats: [{ img: "i-satellite", style: { top: "2%", left: "4%", width: 120 } }, { img: "i-globe", style: { bottom: "6%", right: "6%", width: 84 }, delay: "-3s" }, { img: "p-handheld", style: { bottom: "4%", left: "10%", width: 70 }, delay: "-5s" }] },
    ...(hasOffers ? [{ chip: "فرصت خرید اقتصادی", title: bestSavings ? `تخفیف ویژه تا ${faNum(bestSavings)}٪` : "تخفیف‌های ویژه", accent: "روی کالاهای منتخب", text: "موجودی تخفیف‌دار محدود است؛ همین حالا انتخاب کنید و با فیش واریزی سفارش دهید.", cta: "دیدن تخفیف‌ها", href: "#special-offers", main: "p-rotary",
      sats: [{ img: "i-case", style: { top: "6%", right: "4%", width: 96 }, delay: "-1s" }, { img: "p-handheld", style: { bottom: "2%", left: "6%", width: 74 }, delay: "-3s" }] }] : []),
    { chip: "فناوری روز، در خدمت نقشه‌برداری", title: "پهپاد و سامانه‌های", accent: "مدرن برداشت", text: "تجهیزات پیشرفته‌ی برداشت و نقشه‌برداری هوایی برای پروژه‌های حرفه‌ای.", cta: "مشاوره و خرید", href: STORE_PHONE_TEL, main: "p-drone",
      sats: [{ img: "p-gnss", style: { bottom: "0%", right: "4%", width: 70 }, delay: "-2s" }, { img: "i-compass", style: { top: "6%", left: "6%", width: 66 }, delay: "-4s" }] },
  ];
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    if (hover || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % slides.length), DUR);
    return () => clearTimeout(t);
  }, [i, hover, slides.length]);

  return (
    <section className="nq-hero nq-dark" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-roledescription="carousel" aria-label="معرفی نقشیران">
      {slides.map((s, n) => (
        <div key={s.chip} className={`nq-slide ${n === i ? "is-on" : ""}`} aria-hidden={n !== i}>
          <div className="relative z-10 max-w-xl">
            <span className="nq-chip"><i />{s.chip}</span>
            <h1 className="mt-4 text-3xl font-black leading-[1.35] text-white sm:text-5xl">
              {s.title}<br /><span className="gradient-text">{s.accent}</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-8 text-white/75 sm:text-[15px]">{s.text}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={s.href} tabIndex={n === i ? 0 : -1} className="dk-btn dk-btn-red !w-auto px-8 !py-3.5 !text-sm">{s.cta}</a>
              <a href={STORE_PHONE_TEL} dir="ltr" tabIndex={n === i ? 0 : -1} className="dk-btn dk-btn-ghost !w-auto border border-white/25 px-6 !py-3.5 !text-sm">{STORE_PHONE_DISPLAY}</a>
            </div>
          </div>
          <div className="nq-stage" aria-hidden="true">
            <span className="ring" /><span className="ring r2" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="main relative z-10" src={`${A}${s.main}.webp`} alt="" loading={n === 0 ? "eager" : "lazy"} />
            {s.sats.map((t) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={t.img + String(t.style.top ?? t.style.bottom)} className="sat z-20" src={`${A}${t.img}.webp`} alt="" loading="lazy" style={{ ...t.style, animationDelay: t.delay }} />
            ))}
          </div>
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center gap-1.5">
        {slides.map((s, n) => (
          <button key={s.chip} type="button" aria-label={`اسلاید ${n + 1}`} onClick={() => setI(n)} className={`nq-dot ${n === i ? "is-on" : ""}`} />
        ))}
      </div>
      <div className="nq-bar"><i key={`${i}-${hover}`} className={hover ? "" : "go"} style={{ ["--dur" as string]: `${DUR}ms` }} /></div>
    </section>
  );
}
