"use client";

import { useEffect, useRef, useState } from "react";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import { faNum } from "@/lib/format";

/** Slow horizontal offers rail with native touch scrolling, mouse dragging and manual arrows. */
export default function OffersRail({ products, speed = "slow" }: { products: ProductForCard[]; speed?: "slow" | "normal" | "fast"; title?: string }) {
  const shown = products.slice(0, 12);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, x: 0, left: 0, moved: 0 });
  const pausedUntil = useRef(0);
  const hovered = useRef(false);
  const [visible, setVisible] = useState(true);

  const pause = (duration = 6000) => { pausedUntil.current = Date.now() + duration; };
  const move = (direction: 1 | -1) => {
    const el = viewport.current;
    if (!el) return;
    pause();
    const card = el.querySelector<HTMLElement>(".nq-offer-item");
    const distance = (card?.getBoundingClientRect().width ?? 180) + 16;
    const atEnd = Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 12;
    if (direction === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: direction === 1 ? -distance : distance, behavior: "smooth" });
  };

  useEffect(() => {
    const el = viewport.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = viewport.current;
    if (!el || shown.length < 2) return;
    let frame = 0;
    let previous = 0;
    const pixelsPerSecond = speed === "slow" ? 18 : speed === "normal" ? 28 : 42;
    const animate = (now: number) => {
      if (!previous) previous = now;
      const delta = Math.min(48, now - previous);
      previous = now;
      if (visible && !document.hidden && !hovered.current && !drag.current.active && Date.now() >= pausedUntil.current) {
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (maxScroll > 4) {
          const next = Math.abs(el.scrollLeft) + pixelsPerSecond * delta / 1000;
          el.scrollLeft = next >= maxScroll - 1 ? 0 : -next;
        }
      }
      frame = window.requestAnimationFrame(animate);
    };
    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [visible, shown.length, speed]);

  return (
    <div className="nq-offer-marquee" role="region" aria-label={`محصولات تخفیف‌دار؛ ${faNum(products.length)} کالا`}>
      <div
        ref={viewport}
        className={`nq-offer-viewport ${visible ? "" : "is-off"}`}
        onMouseEnter={() => { hovered.current = true; pause(60000); }}
        onMouseLeave={() => { hovered.current = false; if (!drag.current.active) pause(1200); }}
        onTouchStart={() => pause()}
        onTouchMove={() => pause()}
        onPointerDown={(event) => {
          if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0) || !viewport.current) return;
          drag.current = { active: true, x: event.clientX, left: viewport.current.scrollLeft, moved: 0 };
          viewport.current.setPointerCapture(event.pointerId);
          viewport.current.classList.add("is-dragging");
          pause(60000);
        }}
        onPointerMove={(event) => {
          if (!drag.current.active || !viewport.current) return;
          const dx = event.clientX - drag.current.x;
          drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
          if (drag.current.moved > 3) event.preventDefault();
          viewport.current.scrollLeft = drag.current.left - dx;
        }}
        onPointerUp={(event) => {
          if (viewport.current?.hasPointerCapture(event.pointerId)) viewport.current.releasePointerCapture(event.pointerId);
          drag.current.active = false;
          viewport.current?.classList.remove("is-dragging");
          pause(1200);
        }}
        onPointerCancel={(event) => {
          if (viewport.current?.hasPointerCapture(event.pointerId)) viewport.current.releasePointerCapture(event.pointerId);
          drag.current.active = false;
          viewport.current?.classList.remove("is-dragging");
          pause(1200);
        }}
        onClickCapture={(event) => {
          if (drag.current.moved > 6) {
            event.preventDefault();
            event.stopPropagation();
            drag.current.moved = 0;
          }
        }}
      >
        <div className="nq-offer-track">
          {shown.map((product, index) => (
            <div key={product.id} className="nq-offer-item">
              <ProductCard product={product} index={index} compact />
            </div>
          ))}
        </div>
      </div>
      {shown.length > 1 && (
        <>
          <button type="button" className="nq-offer-arrow nq-offer-prev" aria-label="محصولات قبلی" onClick={() => move(-1)}>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
          <button type="button" className="nq-offer-arrow nq-offer-next" aria-label="محصولات بعدی" onClick={() => move(1)}>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
          </button>
        </>
      )}
    </div>
  );
}
