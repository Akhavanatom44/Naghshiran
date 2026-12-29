"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { faNum } from "@/lib/format";

type Row = { id: number; code: number; name: string; category: string; price: number; discountPercent: number; stock: number; isActive: boolean };
type Sample = { code: number; name: string; from: number; to: number };

async function call(body: unknown) {
  const res = await fetch("/api/admin/pricing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "ارتباط برقرار نشد");
  return data;
}

export default function AdminPricing() {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"percent" | "amount">("percent");
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [value, setValue] = useState("");
  const [rounding, setRounding] = useState(1000);
  const [category, setCategory] = useState("");
  const [preview, setPreview] = useState<{ count: number; sample: Sample[] } | null>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [percent, setPercent] = useState("10");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/products", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setRows(data.products);
    else setMsg(data.error ?? "دریافت محصولات ممکن نشد");
  }, []);
  useEffect(() => {
    let live = true;
    fetch("/api/admin/products", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "دریافت محصولات ممکن نشد");
        return data.products as Row[];
      })
      .then((products) => { if (live) setRows(products); })
      .catch((e) => { if (live) setMsg(e instanceof Error ? e.message : "دریافت محصولات ممکن نشد"); });
    return () => { live = false; };
  }, []);

  const categories = useMemo(() => [...new Set(rows.map((r) => r.category))], [rows]);
  const shown = rows.filter((r) => r.isActive && `${r.name} ${r.code}`.includes(query.trim()));
  const toLatinDigits = (input: string) => input.replace(/[۰-۹٠-٩]/g, (d) =>
    String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(d) % 10),
  );
  const num = Number(toLatinDigits(value).replace(/[,،\s]/g, ""));
  const bulkBody = { action: "bulk-price", mode, direction, value: num, rounding, category: category || undefined };

  const run = async (fn: () => Promise<string | void>) => {
    setBusy(true); setMsg("");
    try { const done = await fn(); if (done) setMsg(done); } catch (e) { setMsg(e instanceof Error ? e.message : "خطا"); } finally { setBusy(false); }
  };
  const togglePick = (code: number) => setPicked((s) => { const n = new Set(s); if (n.has(code)) n.delete(code); else n.add(code); return n; });

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <section className="glass-card space-y-4 rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-black">تغییر قیمت همه محصولات</h2>
        <p className="text-xs leading-6 text-[var(--muted)]">قیمت پایه تمام محصولات (یا یک دسته) با درصد یا مبلغ ثابت بالا یا پایین می‌رود. محصولات «استعلام قیمت» تغییر نمی‌کنند. پیش از اعمال، پیش‌نمایش ببینید.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select className="input-field" value={direction} onChange={(e) => { setDirection(e.target.value as "up" | "down"); setPreview(null); }}>
            <option value="up">افزایش قیمت</option><option value="down">کاهش قیمت</option>
          </select>
          <select className="input-field" value={mode} onChange={(e) => { setMode(e.target.value as "percent" | "amount"); setPreview(null); }}>
            <option value="percent">درصدی (٪)</option><option value="amount">مبلغ ثابت (تومان)</option>
          </select>
          <input className="input-field" inputMode="decimal" placeholder={mode === "percent" ? "مثلاً ۲۰" : "مثلاً ۵۰۰٬۰۰۰"} value={value} onChange={(e) => { setValue(e.target.value); setPreview(null); }} />
          <select className="input-field" value={category} onChange={(e) => { setCategory(e.target.value); setPreview(null); }}>
            <option value="">همه دسته‌ها</option>{categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="input-field" value={rounding} onChange={(e) => { setRounding(Number(e.target.value)); setPreview(null); }}>
            <option value={1}>بدون گرد کردن</option><option value={1000}>گرد به هزار تومان</option><option value={10000}>گرد به ده هزار تومان</option><option value={100000}>گرد به صد هزار تومان</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2">
          <button disabled={busy || !(num > 0)} className="btn-outline rounded-xl px-5 py-2.5 text-sm disabled:opacity-40"
            onClick={() => run(async () => { setPreview(await call({ ...bulkBody, dryRun: true })); })}>پیش‌نمایش</button>
          <button disabled={busy || !preview} className="btn-primary rounded-xl px-5 py-2.5 text-sm disabled:opacity-40"
            onClick={() => { if (!preview || !window.confirm(`قیمت ${faNum(preview.count)} محصول تغییر می‌کند. ادامه می‌دهید؟`)) return;
              void run(async () => { const r = await call(bulkBody); setPreview(null); await load(); return `قیمت ${faNum(r.affected)} محصول به‌روز شد`; }); }}>اعمال تغییر قیمت</button>
        </div>
        {preview && (
          <div className="overflow-x-auto rounded-2xl border border-white/10 p-3 text-xs">
            <p className="mb-2 font-bold text-amber-200">{faNum(preview.count)} محصول تغییر می‌کند؛ نمونه:</p>
            {preview.sample.map((s) => (
              <div key={s.code} className="flex justify-between gap-3 py-1"><span className="truncate">{s.name}</span>
                <span className="whitespace-nowrap">{faNum(s.from)} ← <b className="text-emerald-300">{faNum(s.to)}</b></span></div>
            ))}
          </div>
        )}
      </section>

      <section className="glass-card space-y-4 rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-black">کالاهای تخفیفی</h2>
        <p className="text-xs leading-6 text-[var(--muted)]">محصولات را تیک بزنید و درصد تخفیف بدهید؛ در صفحه اصلی داخل اسلایدر «تخفیف‌های ویژه» نمایش داده می‌شوند و در سبد و سفارش هم اعمال می‌شود.</p>
        <div className="flex flex-wrap items-center gap-2">
          <input className="input-field max-w-xs" placeholder="جست‌وجوی نام یا کد" value={query} onChange={(e) => setQuery(e.target.value)} />
          <input className="input-field w-24" inputMode="numeric" value={percent} onChange={(e) => setPercent(toLatinDigits(e.target.value).replace(/[^0-9]/g, "").slice(0, 2))} aria-label="درصد تخفیف" />
          <span className="text-sm">٪</span>
          <button disabled={busy || !picked.size || !/^\\d{1,2}$/.test(percent) || Number(percent) > 99} className="btn-primary rounded-xl px-4 py-2.5 text-sm disabled:opacity-40"
            onClick={() => run(async () => { await call({ action: "set-discount", codes: [...picked], percent: Number(percent) }); setPicked(new Set()); await load(); return "تخفیف اعمال شد"; })}>اعمال روی انتخاب‌شده‌ها ({faNum(picked.size)})</button>
          <button disabled={busy || !picked.size} className="btn-outline rounded-xl px-4 py-2.5 text-sm disabled:opacity-40"
            onClick={() => run(async () => { await call({ action: "set-discount", codes: [...picked], percent: 0 }); setPicked(new Set()); await load(); return "تخفیف انتخاب‌شده‌ها حذف شد"; })}>حذف تخفیف انتخاب‌شده‌ها</button>
          <button disabled={busy} className="btn-outline rounded-xl px-4 py-2.5 text-sm"
            onClick={() => { if (window.confirm("تخفیف همه محصولات حذف شود؟")) void run(async () => { await call({ action: "clear-all-discounts" }); await load(); return "همه تخفیف‌ها حذف شد"; }); }}>حذف همه تخفیف‌ها</button>
        </div>
        <div className="max-h-[480px] overflow-auto rounded-2xl border border-white/10">
          {shown.map((r) => (
            <label key={r.id} className="flex cursor-pointer items-center gap-3 border-b border-white/5 px-3 py-2.5 text-sm hover:bg-white/5">
              <input type="checkbox" checked={picked.has(r.code)} onChange={() => togglePick(r.code)} className="h-4 w-4" />
              <span className="min-w-0 flex-1 truncate">{r.name}</span>
              <span className="whitespace-nowrap text-xs text-[var(--muted)]">{faNum(r.price)} ت</span>
              {r.discountPercent > 0 && <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-black text-[#fff]">{faNum(r.discountPercent)}٪</span>}
            </label>
          ))}
        </div>
      </section>
      <p role="status" className="min-h-6 text-sm font-bold text-amber-200">{msg}</p>
    </main>
  );
}
