"use client";

import ProductCard, { type ProductForCard } from "@/components/ProductCard";

/** Slow, endless product rail; pauses on hover/focus, scrolls manually on touch devices. */
export default function OffersRail({ products }: { products: ProductForCard[] }) {
  const base = products.length < 6 ? [...products, ...products, ...products] : products;
  const list = [...base, ...base];
  return (
    <div className="nq-rail" aria-label="کالاهای تخفیف‌دار">
      <div className="nq-rail-track" style={{ ["--rail" as string]: `${Math.max(36, base.length * 8)}s` }}>
        {list.map((p, i) => (
          <div key={`${p.id}-${i}`} className="nq-rail-item" aria-hidden={i >= base.length ? true : undefined}>
            <ProductCard product={p} index={i} compact />
          </div>
        ))}
      </div>
    </div>
  );
}
