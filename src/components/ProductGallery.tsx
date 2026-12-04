"use client";

import { useState } from "react";
import ProductImage from "@/components/ProductImage";

/** Main photo plus the side/box shots of an inventory item (missing files are skipped). */
export default function ProductGallery({ code, name, imageUrl, extra = [] }: { code: number; name: string; imageUrl: string; extra?: string[] }) {
  const [active, setActive] = useState(0);
  const [broken, setBroken] = useState<string[]>([]);
  const shots = [imageUrl, ...extra].filter((u) => u && !broken.includes(u));
  const current = shots[active] ?? shots[0] ?? imageUrl;
  return (
    <div className="gal">
      <div className="pdp-img">
        {active === 0 ? (
          <ProductImage code={code} name={name} imageUrl={imageUrl} loading="eager" width={900} height={900} className="pdp-im" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={current} alt={`${name} — تصویر ${active + 1}`} width={900} height={900} className="pdp-im" />
        )}
      </div>
      {shots.length > 1 && (
        <div className="gal-th" role="tablist" aria-label="تصاویر محصول">
          {shots.map((u, i) => (
            <button key={u} type="button" role="tab" aria-selected={i === active} aria-label={`تصویر ${i + 1}`} className={i === active ? "is-on" : ""} onClick={() => setActive(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" width={120} height={120} loading="lazy" onError={() => setBroken((b) => (b.includes(u) ? b : [...b, u]))} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
