"use client";

import { useMemo } from "react";
import OffersCarousel from "@/components/OffersCarousel";
import type { ProductForCard } from "@/components/ProductCard";
import { useFavorites, useRecent } from "@/lib/shop-store";

/** Personal shelves: wishlist and recently viewed products (stored in this browser). */
export default function MyShelves({ products }: { products: ProductForCard[] }) {
  const { ids: favIds } = useFavorites();
  const recentIds = useRecent();
  const byCode = useMemo(() => new Map<number, ProductForCard>(products.map((p): [number, ProductForCard] => [p.code, p])), [products]);
  const pick = (ids: number[]) => ids.map((c) => byCode.get(c)).filter((p): p is ProductForCard => Boolean(p));
  const favs = pick(favIds);
  const recent = pick(recentIds);
  return (
    <>
      {favs.length > 0 && (
        <section id="favorites" className="panel scroll-mt-28" aria-label="علاقه‌مندی‌ها">
          <div className="sec-head"><h2 className="nq-h">علاقه‌مندی‌های شما</h2><span className="nq-more" style={{ cursor: "default" }}>{favs.length.toLocaleString("fa-IR")} کالا</span></div>
          <OffersCarousel products={favs} />
        </section>
      )}
      {recent.length > 0 && (
        <section className="panel" aria-label="بازدیدهای اخیر">
          <div className="sec-head"><h2 className="nq-h">بازدیدهای اخیر شما</h2></div>
          <OffersCarousel products={recent} />
        </section>
      )}
    </>
  );
}
