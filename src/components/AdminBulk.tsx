"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ProductImage from "@/components/ProductImage";
import { faNum } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";

type Row = { id: number; code: number; name: string; category: string; price: number; discountPercent: number; stock: number; isActive: boolean; imageUrl: string };
type Sample = { code: number; name: string; from: number; to: number };
type Tab = "price" | "discount" | "stock" | "category" | "visibility";
type Scope = "picked" | "filtered" | "all";
type Status = "all" | "discount" | "out" | "hidden" | "ask";

const parseNum = (v: string) => Number(v.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[,٬،\s]/g, ""));

async function call(body: unknown) {
  const res = await fetch("/api/admin/pricing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "ارتباط برقرار نشد");
  return data;
}

const TABS: [Tab, string][] = [["price", "قیمت"], ["discount", "تخفیف"], ["stock", "موجودی"], ["category", "دسته‌بندی"], ["visibility", "نمایش در سایت"]];
const STATUSES: [Status, string][] = [["all", "همه"], ["discount", "تخفیف‌دار"], ["out", "ناموجود"], ["ask", "استعلامی"], ["hidden", "پنهان"]];

/** Bulk product manager: pick any products, then change price / discount / stock / visibility in one go. */
export default function AdminBulk() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("");
  const [status, setStatus] = useState<Status>("all");
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [scope, setScope] = useState<Scope>("picked");
  const [tab, setTab] = useState<Tab>("price");
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  // price
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [mode, setMode] = useState<"percent" | "amount">("percent");
  const [value, setValue] = useState("");
  const [rounding, setRounding] = useState(1000);
  const [exact, setExact] = useState("");
  const [preview, setPreview] = useState<{ count: number; sample: Sample[] } | null>(null);
  // discount / stock
  const [percent, setPercent] = useState("10");
  const [stockMode, setStockMode] = useState<"set" | "add">("set");
  const [stockValue, setStockValue] = useState("");
  const [newCat, setNewCat] = useState("");
  const panel = useRef<HTMLElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/products", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "دریافت محصولات ممکن نشد");
      setRows(data.products);
    } catch (e) {
      setMsg({ text: e instanceof Error ? e.message : "ارتباط برقرار نشد", bad: true });
    } finally {
      setLoaded(true);
    }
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
      .catch((e) => {
        if (live) setMsg({ text: e instanceof Error ? e.message : "ارتباط برقرار نشد", bad: true });
      })
      .finally(() => { if (live) setLoaded(true); });
    return () => { live = false; };
  }, []);

  const categories = useMemo(() => [...new Set(rows.map((r) => r.category).filter(Boolean))], [rows]);
  const filtered = useMemo(() => {
    const q = normalizeSearch(query.trim());
    return rows.filter((r) => {
      if (cat && r.category !== cat) return false;
      if (status === "discount" && !(r.discountPercent > 0)) return false;
      if (status === "out" && r.stock > 0) return false;
      if (status === "hidden" && r.isActive) return false;
      if (status === "ask" && r.price > 0) return false;
      if (status !== "hidden" && status !== "all" && !r.isActive) return false;
      return !q || normalizeSearch(`${r.name} ${r.code} NQ-${String(r.code).padStart(3, "0")} ${r.category}`).includes(q);
    });
  }, [rows, query, cat, status]);

  const counts = useMemo(() => ({
    all: rows.length,
    discount: rows.filter((r) => r.isActive && r.discountPercent > 0).length,
    out: rows.filter((r) => r.isActive && r.stock <= 0).length,
    hidden: rows.filter((r) => !r.isActive).length,
  }), [rows]);

  const targetCodes = useMemo(() => {
    if (scope === "all") return rows.map((r) => r.code);
    if (scope === "filtered") return filtered.map((r) => r.code);
    return [...picked];
  }, [scope, rows, filtered, picked]);
  const allShownPicked = filtered.length > 0 && filtered.every((r) => picked.has(r.code));

  const toggle = (code: number) => setPicked((s) => { const n = new Set(s); if (n.has(code)) n.delete(code); else n.add(code); return n; });
  const toggleAllShown = () => setPicked((s) => { const n = new Set(s); if (allShownPicked) filtered.forEach((r) => n.delete(r.code)); else filtered.forEach((r) => n.add(r.code)); return n; });

  const run = async (fn: () => Promise<string | void>) => {
    if (!targetCodes.length) { setMsg({ text: "ابتدا چند محصول را انتخاب کنید", bad: true }); return; }
    setBusy(true); setMsg(null);
    try { const done = await fn(); if (done) setMsg({ text: done, bad: false }); }
    catch (e) { setMsg({ text: e instanceof Error ? e.message : "خطا", bad: true }); }
    finally { setBusy(false); }
  };
  const confirmApply = (what: string) => window.confirm(`${what} برای ${faNum(targetCodes.length)} محصول اعمال شود؟`);

  const adjustBody = { action: "bulk-price", mode, direction, value: parseNum(value), rounding, codes: targetCodes };
  const priceReady = parseNum(value) > 0;
  const scopeLabel = scope === "picked" ? `انتخاب‌شده‌ها (${faNum(picked.size)})` : scope === "filtered" ? `همه‌ی نتایج فیلتر (${faNum(filtered.length)})` : `کل محصولات (${faNum(rows.length)})`;

  return (
    <main className="wrap ab">
      <div className="ab-stats">
        {[["کل محصولات", counts.all], ["تخفیف‌دار", counts.discount], ["ناموجود", counts.out], ["پنهان", counts.hidden]].map(([l, n]) => (
          <div key={l as string}><b>{faNum(n as number)}</b><small>{l}</small></div>
        ))}
      </div>

      <div className="ab-grid">
        <section className="panel ab-list" aria-label="فهرست محصولات">
          <div className="ab-filters">
            <input className="input-field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="جست‌وجوی نام، کد (مثلاً NQ-012) یا دسته" aria-label="جست‌وجو" />
            <select className="input-field" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="دسته‌بندی">
              <option value="">همه دسته‌ها</option>{categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="chips" role="group" aria-label="وضعیت">
            {STATUSES.map(([k, l]) => <button key={k} type="button" className={`chip ${status === k ? "is-on" : ""}`} onClick={() => setStatus(k)}>{l}</button>)}
          </div>
          <label className="ab-all">
            <input type="checkbox" checked={allShownPicked} onChange={toggleAllShown} />
            <span>انتخاب همه‌ی {faNum(filtered.length)} محصولِ نمایش‌داده‌شده</span>
            {picked.size > 0 && <button type="button" className="nq-more" onClick={(e) => { e.preventDefault(); setPicked(new Set()); }}>پاک کردن انتخاب ({faNum(picked.size)})</button>}
          </label>
          <div className="ab-rows">
            {!loaded && <p className="ab-empty">در حال بارگذاری ...</p>}
            {loaded && filtered.length === 0 && <p className="ab-empty">محصولی با این فیلتر پیدا نشد</p>}
            {filtered.map((r) => (
              <label key={r.id} className={`ab-row ${picked.has(r.code) ? "is-on" : ""} ${r.isActive ? "" : "is-hidden"}`}>
                <input type="checkbox" checked={picked.has(r.code)} onChange={() => toggle(r.code)} aria-label={`انتخاب ${r.name}`} />
                <span className="ab-th"><ProductImage code={r.code} name={r.name} imageUrl={r.imageUrl} width={72} height={72} className="ab-im" /></span>
                <span className="ab-name"><b>{r.name}</b><small>NQ-{String(r.code).padStart(3, "0")} · {r.category}{r.isActive ? "" : " · پنهان"}</small></span>
                <span className="ab-price">{r.price > 0 ? <>{faNum(r.price)}<small>تومان</small></> : <em>استعلامی</em>}</span>
                <span className="ab-tags">
                  {r.discountPercent > 0 && <i className="tag-off">{faNum(r.discountPercent)}٪</i>}
                  <i className={r.stock > 0 ? "tag-ok" : "tag-bad"}>{r.stock > 0 ? `${faNum(r.stock)} عدد` : "ناموجود"}</i>
                </span>
              </label>
            ))}
          </div>
        </section>

        <aside ref={panel} id="bulk-panel" className="panel ab-panel" aria-label="اعمال تغییر گروهی">
          <h2 className="nq-h" style={{ marginBottom: 12 }}>اعمال تغییر گروهی</h2>
          <div className="ab-scope" role="radiogroup" aria-label="دامنه‌ی تغییر">
            {([["picked", `انتخاب‌شده‌ها (${faNum(picked.size)})`], ["filtered", `نتایج فیلتر (${faNum(filtered.length)})`], ["all", `کل محصولات (${faNum(rows.length)})`]] as [Scope, string][]).map(([k, l]) => (
              <button key={k} type="button" role="radio" aria-checked={scope === k} className={scope === k ? "is-on" : ""} onClick={() => { setScope(k); setPreview(null); }}>{l}</button>
            ))}
          </div>
          <div className="ab-tabs" role="tablist">
            {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "is-on" : ""} onClick={() => { setTab(k); setPreview(null); }}>{l}</button>)}
          </div>

          {tab === "price" && (
            <div className="ab-form">
              <p className="ab-hint">افزایش یا کاهش قیمت به‌صورت درصدی یا مبلغ ثابت. کالاهای «استعلامی» تغییر نمی‌کنند. قبل از اعمال، پیش‌نمایش ببینید.</p>
              <div className="ab-two">
                <select className="input-field" value={direction} onChange={(e) => { setDirection(e.target.value as "up"); setPreview(null); }} aria-label="جهت"><option value="up">افزایش قیمت</option><option value="down">کاهش قیمت</option></select>
                <select className="input-field" value={mode} onChange={(e) => { setMode(e.target.value as "percent"); setPreview(null); }} aria-label="نوع"><option value="percent">درصدی (٪)</option><option value="amount">مبلغ ثابت (تومان)</option></select>
              </div>
              <div className="ab-two">
                <input className="input-field" inputMode="decimal" placeholder={mode === "percent" ? "مثلاً ۲۰" : "مثلاً ۵۰۰٬۰۰۰"} value={value} onChange={(e) => { setValue(e.target.value); setPreview(null); }} aria-label="مقدار" />
                <select className="input-field" value={rounding} onChange={(e) => { setRounding(Number(e.target.value)); setPreview(null); }} aria-label="گرد کردن"><option value={1}>بدون گرد کردن</option><option value={1000}>گرد به هزار تومان</option><option value={10000}>گرد به ده هزار</option><option value={100000}>گرد به صد هزار</option></select>
              </div>
              <div className="ab-btns">
                <button type="button" disabled={busy || !priceReady} className="btn-outline ab-btn" onClick={() => run(async () => { setPreview(await call({ ...adjustBody, dryRun: true })); })}>پیش‌نمایش</button>
                <button type="button" disabled={busy || !preview} className="btn-primary ab-btn" onClick={() => { if (!confirmApply(`${direction === "up" ? "افزایش" : "کاهش"} قیمت`)) return; void run(async () => { const r = await call(adjustBody); setPreview(null); await load(); return `قیمت ${faNum(r.affected)} محصول به‌روز شد`; }); }}>اعمال تغییر قیمت</button>
              </div>
              {preview && (
                <div className="ab-preview">
                  <p>{faNum(preview.count)} محصول تغییر می‌کند؛ نمونه:</p>
                  {preview.sample.map((s) => <div key={s.code}><span>{s.name}</span><span>{faNum(s.from)} ← <b>{faNum(s.to)}</b></span></div>)}
                </div>
              )}
              <hr className="ab-hr" />
              <p className="ab-hint">یا یک قیمت دقیق برای همه‌ی محصولات دامنه‌ی بالا ثبت کنید (صفر = استعلام قیمت):</p>
              <div className="ab-two">
                <input className="input-field" inputMode="numeric" placeholder="قیمت دقیق (تومان)" value={exact} onChange={(e) => setExact(e.target.value)} aria-label="قیمت دقیق" />
                <button type="button" disabled={busy || exact.trim() === "" || !(parseNum(exact) >= 0)} className="btn-primary ab-btn" onClick={() => { if (!confirmApply(`قیمت ${faNum(parseNum(exact))} تومان`)) return; void run(async () => { const r = await call({ action: "set-price", codes: targetCodes, price: Math.round(parseNum(exact)) }); await load(); return `قیمت ${faNum(r.affected)} محصول ثبت شد`; }); }}>ثبت قیمت</button>
              </div>
            </div>
          )}

          {tab === "discount" && (
            <div className="ab-form">
              <p className="ab-hint">کالاهای تخفیف‌دار بلافاصله در ریل «تخفیف‌های ویژه»‌ی صفحه اصلی و بنر «پیشنهاد ویژه» نمایش داده می‌شوند و در سبد و سفارش هم اعمال می‌شوند.</p>
              <div className="ab-quick">{[5, 10, 15, 20, 25, 30, 40, 50].map((p) => <button key={p} type="button" className={Number(percent) === p ? "is-on" : ""} onClick={() => setPercent(String(p))}>{faNum(p)}٪</button>)}</div>
              <div className="ab-two">
                <input className="input-field" inputMode="numeric" value={percent} onChange={(e) => setPercent(e.target.value)} aria-label="درصد تخفیف" />
                <button type="button" disabled={busy} className="btn-primary ab-btn" onClick={() => { const p = Math.min(99, Math.max(1, Math.round(parseNum(percent)) || 0)); if (!confirmApply(`تخفیف ${faNum(p)}٪`)) return; void run(async () => { const r = await call({ action: "set-discount", codes: targetCodes, percent: p }); await load(); return `تخفیف ${faNum(p)}٪ روی ${faNum(r.affected)} محصول اعمال شد`; }); }}>اعمال تخفیف</button>
              </div>
              <div className="ab-btns">
                <button type="button" disabled={busy} className="btn-outline ab-btn" onClick={() => { if (!confirmApply("حذف تخفیف")) return; void run(async () => { const r = await call({ action: "set-discount", codes: targetCodes, percent: 0 }); await load(); return `تخفیف ${faNum(r.affected)} محصول حذف شد`; }); }}>حذف تخفیف دامنه</button>
                <button type="button" disabled={busy} className="btn-outline ab-btn" onClick={() => { if (window.confirm("تخفیف همه‌ی محصولات سایت حذف شود؟")) void run(async () => { await call({ action: "clear-all-discounts" }); await load(); return "همه‌ی تخفیف‌ها حذف شد"; }); }}>حذف همه‌ی تخفیف‌ها</button>
              </div>
            </div>
          )}

          {tab === "stock" && (
            <div className="ab-form">
              <p className="ab-hint">موجودی را برای دامنه‌ی بالا مقدار دقیق بگذارید، یا عددی به موجودی فعلی اضافه/کم کنید. صفر یعنی ناموجود.</p>
              <div className="ab-two">
                <select className="input-field" value={stockMode} onChange={(e) => setStockMode(e.target.value as "set")} aria-label="نوع"><option value="set">موجودی دقیق</option><option value="add">اضافه / کم کردن</option></select>
                <input className="input-field" inputMode="numeric" placeholder={stockMode === "set" ? "مثلاً ۵" : "مثلاً ۲ یا ‎-۱"} value={stockValue} onChange={(e) => setStockValue(e.target.value)} aria-label="مقدار" />
              </div>
              <button type="button" disabled={busy || stockValue.trim() === "" || !Number.isFinite(parseNum(stockValue))} className="btn-primary ab-btn" onClick={() => { if (!confirmApply("تغییر موجودی")) return; void run(async () => { const r = await call({ action: "set-stock", codes: targetCodes, mode: stockMode, value: Math.round(parseNum(stockValue)) }); await load(); return `موجودی ${faNum(r.affected)} محصول به‌روز شد`; }); }}>اعمال موجودی</button>
            </div>
          )}

          {tab === "category" && (
            <div className="ab-form">
              <p className="ab-hint">دسته‌بندی محصولات انتخاب‌شده را عوض کنید؛ یک دسته‌ی موجود را بنویسید/انتخاب کنید یا نام یک دسته‌ی جدید بسازید.</p>
              <input className="input-field" list="ab-cats" value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="نام دسته‌بندی" aria-label="دسته‌بندی جدید" maxLength={64} />
              <datalist id="ab-cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
              <button type="button" disabled={busy || !newCat.trim()} className="btn-primary ab-btn" onClick={() => { if (!confirmApply(`انتقال به دسته‌ی «${newCat.trim()}»`)) return; void run(async () => { const r = await call({ action: "set-category", codes: targetCodes, category: newCat.trim() }); await load(); return `${faNum(r.affected)} محصول به «${newCat.trim()}» منتقل شد`; }); }}>انتقال به این دسته</button>
            </div>
          )}

          {tab === "visibility" && (
            <div className="ab-form">
              <p className="ab-hint">محصول پنهان در فروشگاه دیده نمی‌شود اما حذف هم نمی‌شود و سفارش‌های قبلی‌اش سالم می‌ماند.</p>
              <div className="ab-btns">
                <button type="button" disabled={busy} className="btn-primary ab-btn" onClick={() => { if (!confirmApply("نمایش در سایت")) return; void run(async () => { const r = await call({ action: "set-active", codes: targetCodes, active: true }); await load(); return `${faNum(r.affected)} محصول نمایش داده می‌شود`; }); }}>نمایش در سایت</button>
                <button type="button" disabled={busy} className="btn-outline ab-btn" onClick={() => { if (!confirmApply("پنهان کردن")) return; void run(async () => { const r = await call({ action: "set-active", codes: targetCodes, active: false }); await load(); return `${faNum(r.affected)} محصول پنهان شد`; }); }}>پنهان کردن</button>
              </div>
            </div>
          )}

          <p className="ab-scope-note">دامنه‌ی فعلی: <b>{scopeLabel}</b></p>
          <p role="status" aria-live="polite" className={`ab-msg ${msg?.bad ? "bad" : ""}`}>{msg?.text}</p>
        </aside>
      </div>

      {picked.size > 0 && (
        <button type="button" className="ab-fab" onClick={() => { setScope("picked"); panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
          {faNum(picked.size)} محصول انتخاب شد — اعمال تغییر
        </button>
      )}
    </main>
  );
}
