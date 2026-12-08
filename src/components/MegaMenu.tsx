"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { categoryArt } from "@/lib/category-art";
import { faNum } from "@/lib/format";

export type MegaCategory = { name: string; count: number };

/** "دسته‌بندی تجهیزات" drop-down (Digikala-style) with a picture for every category. */
export default function MegaMenu({ categories }: { categories: MegaCategory[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const away = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, []);

  const hover = (state: boolean) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(state), state ? 60 : 160);
  };

  return (
    <div ref={box} className="mega" onMouseEnter={() => hover(true)} onMouseLeave={() => hover(false)}>
      <button type="button" className="mega-btn" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((v) => !v)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
        دسته‌بندی تجهیزات
      </button>
      {open && (
        <div className="mega-panel" role="menu">
          {categories.map((c) => (
            <Link key={c.name} href={`/?cat=${encodeURIComponent(c.name)}#shop`} className="mega-item" role="menuitem" onClick={() => setOpen(false)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <i><img src={`/images/nq/t-${categoryArt(c.name)}.webp`} alt="" loading="lazy" width={36} height={36} /></i>
              <span><b>{c.name}</b><small>{faNum(c.count)} کالا</small></span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
