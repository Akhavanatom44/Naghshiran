"use client";

import { useEffect, useRef, useState } from "react";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";
import { RAIL_SECONDS_PER_CARD, type SiteConfig } from "@/lib/site-config";
import { faNum } from "@/lib/format";

/** "Discount train": an engine pulls the discounted products (wagons on rails) slowly across the page. */
export default function OffersRail({ products, speed = "slow", title = "قطار تخفیف‌های ویژه" }: { products: ProductForCard[]; speed?: SiteConfig["rail"]["speed"]; title?: string }) {
  const shown = products.slice(0, 8);
  const base = shown.length < 6 ? [...shown, ...shown, ...shown] : shown;
  const seconds = Math.max(30, Math.round(base.length * RAIL_SECONDS_PER_CARD[speed] + 8));
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const train = (copy: number) => (
    <>
      <div className="nq-engine" aria-hidden="true">
        <span className="nq-lamp" />
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z" /></svg>
        <b>{title}</b>
        <small>{faNum(products.length)} کالا با قیمت ویژه</small>
        <span className="nq-wheels"><i /><i /><i /></span>
      </div>
      {base.map((p, i) => (
        <div key={`${copy}-${p.id}-${i}`} className="nq-rail-item wagon" aria-hidden={copy > 0 ? true : undefined}>
          <ProductCard product={p} index={copy === 0 ? i : 60 + i} compact />
          <span className="nq-wheels"><i /><i /></span>
        </div>
      ))}
    </>
  );
  return (
    <div ref={box} className={`nq-train ${visible ? "" : "is-off"}`} aria-label="کالاهای تخفیف‌دار">
      <div className="nq-rail">
        <div className="nq-rail-track" style={{ ["--rail" as string]: `${seconds}s` }}>
          {train(0)}
          {train(1)}
        </div>
      </div>
      <div className="nq-tracks" aria-hidden="true" />
    </div>
  );
}
