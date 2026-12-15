"use client";

import { useEffect, useRef, useState } from "react";
import { BUILTIN_SLIDES, type SlideCfg } from "@/lib/site-config";

const A = "/images/nq/";
const AUTOPLAY_MS = 5500;

type Resolved = { id: string; d: string; m: string; alt: string; href: string };

function resolve(slides: SlideCfg[]): Resolved[] {
  const out: Resolved[] = [];
  for (const s of slides) {
    if (!s.enabled) continue;
    const b = BUILTIN_SLIDES[s.id];
    if (b) out.push({ id: s.id, d: b.d, m: b.m, alt: b.alt, href: s.href });
    else if (s.custom) out.push({ id: s.id, d: s.custom.desktop, m: s.custom.mobile, alt: s.custom.alt, href: s.href });
  }
  return out;
}
const src = (v: string) => (v.startsWith("/") ? v : `${A}${v}.webp`);

/** Swipe/drag banner carousel: follows the finger, flicks to the next banner, auto-advances, 3D slides + photo banners. */
export default function HeroSlider({ slides }: { slides: SlideCfg[] }) {
  const list = resolve(slides);
  const count = list.length;
  const [i, setI] = useState(0);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  // Only the visible banner is downloaded at first; the next one is fetched just before auto-advance or on first touch.
  const [seen, setSeen] = useState<number[]>([0]);
  const reveal = (...ns: number[]) => setSeen((v) => (ns.every((n) => v.includes(n)) ? v : [...new Set([...v, ...ns])]));
  const box = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; t: number } | null>(null);
  const moved = useRef(false);
  const go = (n: number) => setI(count ? (n + count) % count : 0);

  useEffect(() => {
    if (paused || dragging || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((v) => (v + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [i, paused, dragging, count]);

  useEffect(() => {
    if (count < 2 || paused || dragging) return;
    // Fetch the following banner shortly before the carousel moves to it.
    const t = setTimeout(() => reveal((i + 1) % count), AUTOPLAY_MS - 1500);
    return () => clearTimeout(t);
  }, [i, paused, dragging, count]);
  useEffect(() => { if (!seen.includes(i)) reveal(i); }, [i, seen]);

  if (count === 0) return null;

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    reveal((i + 1) % count, (i - 1 + count) % count);
    start.current = { x: e.clientX, t: Date.now() };
    moved.current = false;
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    const d = e.clientX - start.current.x;
    if (Math.abs(d) > 6) {
      moved.current = true;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    }
    setDx(d);
  };
  const onUp = (e: React.PointerEvent) => {
    if (!start.current) return;
    const width = box.current?.clientWidth ?? 1;
    const d = e.clientX - start.current.x;
    const v = d / Math.max(1, Date.now() - start.current.t); // px per ms
    start.current = null;
    setDragging(false);
    setDx(0);
    // Finger moving right reveals the banner on the left, which is the NEXT one in a right-to-left page.
    if (d > width * 0.16 || v > 0.55) go(i + 1);
    else if (d < -width * 0.16 || v < -0.55) go(i - 1);
  };

  return (
    <section
      ref={box}
      className="bn"
      aria-roledescription="carousel"
      aria-label="بنرهای نقشیران"
      onMouseEnter={() => { setPaused(true); reveal((i + 1) % count, (i - 1 + count) % count); }}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => { start.current = null; setDragging(false); setDx(0); }}
      onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; } }}
    >
      <div className={`bn-track ${dragging ? "is-drag" : ""}`} style={{ transform: `translateX(calc(${i * 100}% + ${dx}px))` }}>
        {list.map((s, n) => (
          <a key={s.id} href={s.href} className="bn-slide" aria-hidden={n !== i} tabIndex={n === i ? 0 : -1} aria-label={s.alt} draggable={false}>
            {seen.includes(n) && (
              <picture>
                <source media="(min-width: 768px)" srcSet={src(s.d)} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src(s.m)} alt={s.alt} draggable={false} width={1400} height={730} fetchPriority={n === 0 ? "high" : "auto"} />
              </picture>
            )}
          </a>
        ))}
      </div>
      {count > 1 && (
        <>
          <button type="button" className="bn-arrow bn-prev" onClick={() => go(i - 1)} aria-label="بنر قبلی">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
          <button type="button" className="bn-arrow bn-next" onClick={() => go(i + 1)} aria-label="بنر بعدی">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
          </button>
          <div className="bn-dots">
            {list.map((s, n) => <button key={s.id} type="button" aria-label={`بنر ${n + 1}`} onClick={() => go(n)} className={`bn-dot ${n === i ? "is-on" : ""}`} />)}
          </div>
          <div className="bn-bar"><i key={`${i}-${paused}-${dragging}`} className={paused || dragging ? "" : "go"} /></div>
        </>
      )}
    </section>
  );
}
