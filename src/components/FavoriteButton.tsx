"use client";

import { useFavorites } from "@/lib/shop-store";

export default function FavoriteButton({ code, name, className = "" }: { code: number; name: string; className?: string }) {
  const { has, toggle } = useFavorites();
  const on = has(code);
  return (
    <button
      type="button"
      className={`fav ${on ? "is-on" : ""} ${className}`}
      aria-pressed={on}
      aria-label={on ? `حذف ${name} از علاقه‌مندی‌ها` : `افزودن ${name} به علاقه‌مندی‌ها`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(code); }}
    >
      <svg viewBox="0 0 24 24" width="19" height="19" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21C12 21 3 15.5 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-9 12-9 12z" />
      </svg>
    </button>
  );
}
