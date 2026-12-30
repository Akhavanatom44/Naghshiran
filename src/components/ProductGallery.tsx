"use client";

import { useEffect, useState } from "react";
import ProductImage from "@/components/ProductImage";
import { photoVariant } from "@/lib/image-url";

/** Small thumbnail that falls back to the original file when the generated small copy does not exist. */
function Thumb({ src, alt }: { src: string; alt: string }) {
  const small = photoVariant(src, "thumb");
  const [url, setUrl] = useState(small);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} width={120} height={120} loading="lazy" decoding="async" onError={() => url !== src && setUrl(src)} />;
}

/**
 * Product photos: a medium-size picture on the page (fast), thumbnails below,
 * and the full-size original only when the visitor taps the picture to zoom.
 */
export default function ProductGallery({ code, name, imageUrl, extra = [] }: { code: number; name: string; imageUrl: string; extra?: string[] }) {
  const [active, setActive] = useState(0);
  const [broken, setBroken] = useState<string[]>([]);
  const [zoom, setZoom] = useState(false);
  const shots = [imageUrl, ...extra].filter((u) => u && !broken.includes(u));
  const current = shots[active] ?? shots[0] ?? imageUrl;
  // The side / box photos may not have been uploaded yet: probe them once and drop the missing ones.
  useEffect(() => {
    let live = true;
    extra.forEach((u) => { fetch(u, { method: "HEAD" }).then((r) => { if (!r.ok && live) setBroken((b) => (b.includes(u) ? b : [...b, u])); }).catch(() => {}); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [extra.join("|")]);

  useEffect(() => {
    if (!zoom) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(false); };
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = prev; };
  }, [zoom]);

  return (
    <div className="gal">
      <button type="button" className="pdp-img" onClick={() => setZoom(true)} aria-label="مشاهده‌ی تصویر بزرگ‌تر">
        {active === 0 ? (
          <ProductImage code={code} name={name} imageUrl={imageUrl} variant="medium" loading="eager" fetchPriority="high" width={900} height={900} className="pdp-im" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoVariant(current, "medium")} onError={(e) => { if (e.currentTarget.src.indexOf(current) < 0) e.currentTarget.src = current; }} alt={`${name} — تصویر ${active + 1}`} width={900} height={900} className="pdp-im" />
        )}
        <span className="pdp-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5M11 8v6M8 11h6" /></svg></span>
      </button>
      {shots.length > 1 && (
        <div className="gal-th" role="tablist" aria-label="تصاویر محصول">
          {shots.map((u, i) => (
            <button key={u} type="button" role="tab" aria-selected={i === active} aria-label={`${name} — تصویر ${i + 1}`} className={i === active ? "is-on" : ""} onClick={() => setActive(i)}>
              <Thumb src={u} alt={`${name} — تصویر ${i + 1}`} />
            </button>
          ))}
        </div>
      )}
      {zoom && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={name} onClick={() => setZoom(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current} alt={name} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="lb-x" onClick={() => setZoom(false)} aria-label="بستن">✕</button>
        </div>
      )}
    </div>
  );
}
