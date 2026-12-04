"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import { faNum } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";

type Hit = { code: number; name: string; category?: string; price: number; imageUrl: string; stock: number; discountPercent?: number };

/** Header search with live suggestions (thumbnail, name, price), like Digikala/Amazon. */
export default function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState<Hit[] | null>(null);
  const box = useRef<HTMLFormElement>(null);

  const load = async () => {
    if (all) return;
    try {
      const res = await fetch("/api/products");
      const data = (await res.json()) as { products?: Hit[] };
      setAll(Array.isArray(data.products) ? data.products : []);
    } catch {
      setAll([]);
    }
  };

  useEffect(() => {
    const away = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const hits = useMemo(() => {
    const term = normalizeSearch(q.trim());
    if (!term || !all) return [];
    return all.filter((p) => normalizeSearch(`${p.name} ${p.category ?? ""} ${p.code}`).includes(term)).slice(0, 6);
  }, [q, all]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    const term = q.trim();
    router.push(term ? `/?q=${encodeURIComponent(term)}#shop` : "/#shop");
  };

  return (
    <form ref={box} onSubmit={submit} role="search" className="hd-search" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <input
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => { setOpen(true); void load(); }}
        type="search"
        autoComplete="off"
        aria-label="جست‌وجو در فروشگاه"
        placeholder="جست‌وجوی توتال استیشن، GNSS، تراز ..."
      />
      <button type="submit" aria-label="جست‌وجو">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </button>
      {open && q.trim() && (
        <div className="sg" role="listbox" aria-label="پیشنهاد محصولات">
          {hits.length === 0 ? (
            <p className="sg-empty">{all ? "محصولی پیدا نشد؛ عبارت دیگری را امتحان کنید." : "در حال جست‌وجو ..."}</p>
          ) : (
            hits.map((p) => (
              <Link key={p.code} href={`/products/${p.code}`} onClick={() => setOpen(false)} className="sg-item" role="option" aria-selected="false">
                <span className="sg-img"><ProductImage code={p.code} name={p.name} imageUrl={p.imageUrl} width={96} height={96} className="sg-im" /></span>
                <span className="sg-txt">
                  <b>{p.name}</b>
                  <small>{p.category}{p.stock <= 0 ? " · ناموجود" : ""}</small>
                </span>
                <span className="sg-price">{p.price > 0 ? <>{faNum(p.price)}<small>تومان</small></> : "استعلام"}</span>
              </Link>
            ))
          )}
          {hits.length > 0 && <button type="submit" className="sg-all">مشاهده همه نتایج برای «{q.trim()}»</button>}
        </div>
      )}
    </form>
  );
}
