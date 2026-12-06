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

  useEffect(() => {
    if (products.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (Date.now() < pausedUntil.current || document.hidden) return;
      goTo((index.current + 1) % products.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [goTo, products.length]);

  const syncIndex = () => {
    const el = track.current;
    if (!el) return;
    const right = el.getBoundingClientRect().right;
    let best = 0, bestDist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const d = Math.abs(c.getBoundingClientRect().right - right);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    index.current = best;
  };

  return (
    <div className="offers-wrap" onMouseEnter={() => (pausedUntil.current = Date.now() + 60000)} onMouseLeave={() => (pausedUntil.current = Date.now() + 1500)}>
      <div
        ref={track}
        className="offers-track"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") return;
          drag.current = { down: true, x: e.clientX, left: track.current!.scrollLeft, moved: 0 };
          track.current!.classList.add("is-dragging");
        }}
        onPointerMove={(e) => {
          if (!drag.current.down) return;
          const dx = e.clientX - drag.current.x;
          drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
          track.current!.scrollLeft = drag.current.left - dx;
        }}
        onPointerUp={() => { drag.current.down = false; track.current?.classList.remove("is-dragging"); syncIndex(); }}
        onPointerLeave={() => { if (drag.current.down) { drag.current.down = false; track.current?.classList.remove("is-dragging"); syncIndex(); } }}
        onTouchStart={() => (pausedUntil.current = Date.now() + 6000)}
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
