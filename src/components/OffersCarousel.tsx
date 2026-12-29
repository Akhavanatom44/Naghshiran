"use client";

import { useCallback, useEffect, useRef } from "react";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";

/** Auto-advancing, swipeable (touch + mouse drag) horizontal product slider, RTL-safe. */
export default function OffersCarousel({ products }: { products: ProductForCard[] }) {
  const track = useRef<HTMLDivElement>(null);
  const index = useRef(0);
  const pausedUntil = useRef(0);
  const drag = useRef({ down: false, x: 0, left: 0, moved: 0 });

  const goTo = useCallback((i: number) => {
    const el = track.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (!el || !child) return;
    index.current = i;
    el.scrollTo({ left: child.offsetLeft + child.offsetWidth - el.clientWidth, behavior: "smooth" });
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    const n = products.length;
    pausedUntil.current = Date.now() + 6000;
    goTo((index.current + dir + n) % n);
  }, [goTo, products.length]);

  const syncIndex = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const right = el.getBoundingClientRect().right;
    let best = 0, bestDist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const d = Math.abs(c.getBoundingClientRect().right - right);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    index.current = best;
  }, []);

  useEffect(() => {
    if (products.length < 2) return;
    const timer = window.setInterval(() => {
      const el = track.current;
      if (!el || document.hidden || drag.current.down || Date.now() < pausedUntil.current) return;
      syncIndex();
      goTo((index.current + 1) % products.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [goTo, products.length, syncIndex]);

  return (
    <div className="offers-wrap" onMouseEnter={() => (pausedUntil.current = Date.now() + 60000)} onMouseLeave={() => (pausedUntil.current = Date.now() + 1500)} onFocusCapture={() => (pausedUntil.current = Date.now() + 60000)} onWheel={() => (pausedUntil.current = Date.now() + 6000)}>
      <div
        ref={track}
        className="offers-track"
        onPointerDown={(e) => {
          if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0) || !track.current) return;
          drag.current = { down: true, x: e.clientX, left: track.current.scrollLeft, moved: 0 };
          track.current.setPointerCapture(e.pointerId);
          track.current.classList.add("is-dragging");
          pausedUntil.current = Date.now() + 6000;
        }}
        onPointerMove={(e) => {
          if (!drag.current.down) return;
          const dx = e.clientX - drag.current.x;
          drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
          if (drag.current.moved > 3) e.preventDefault();
          track.current!.scrollLeft = drag.current.left - dx;
        }}
        onPointerUp={(e) => {
          if (track.current?.hasPointerCapture(e.pointerId)) track.current.releasePointerCapture(e.pointerId);
          drag.current.down = false;
          track.current?.classList.remove("is-dragging");
          pausedUntil.current = Date.now() + 1200;
          syncIndex();
        }}
        onPointerCancel={(e) => {
          if (track.current?.hasPointerCapture(e.pointerId)) track.current.releasePointerCapture(e.pointerId);
          drag.current.down = false;
          track.current?.classList.remove("is-dragging");
          syncIndex();
        }}
        onTouchStart={() => (pausedUntil.current = Date.now() + 6000)}
        onTouchMove={() => (pausedUntil.current = Date.now() + 6000)}
        onScroll={() => { if (!drag.current.down && Date.now() < pausedUntil.current) syncIndex(); }}
        onClickCapture={(e) => { if (drag.current.moved > 6) { e.preventDefault(); e.stopPropagation(); drag.current.moved = 0; } }}
      >
        {products.map((p, i) => (
          <div key={p.id} className="offers-item"><ProductCard product={p} index={i} compact /></div>
        ))}
      </div>
      {products.length > 1 && (
        <>
          <button type="button" aria-label="قبلی" onClick={() => step(-1)} className="offers-arrow prev"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></button>
          <button type="button" aria-label="بعدی" onClick={() => step(1)} className="offers-arrow next"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg></button>
        </>
      )}
    </div>
  );
}
