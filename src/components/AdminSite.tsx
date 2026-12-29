"use client";

import { useEffect, useState } from "react";
import { BUILTIN_SLIDES, DEFAULT_CONFIG, isSafeHref, isSafeImage, type SiteConfig, type SlideCfg } from "@/lib/site-config";

type Prod = { code: number; name: string; price: number; stock: number; isActive: boolean };

const LINKS: [string, string][] = [["#shop", "فروشگاه (همه محصولات)"], ["#special-offers", "تخفیف‌های ویژه"], ["#categories", "دسته‌بندی‌ها"], ["tel:+989131147897", "تماس تلفنی"]];

/** Manager controls for how the storefront looks: banners, announcement bar, deal spotlight, discount train, shelves, promos. */
export default function AdminSite() {
  const [cfg, setCfg] = useState<SiteConfig>(DEFAULT_CONFIG);
  const [prods, setProds] = useState<Prod[]>([]);
  const [msg, setMsg] = useState<{ text: string; bad: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [nb, setNb] = useState({ desktop: "", mobile: "", alt: "", href: "#shop" });

  useEffect(() => {
    let live = true;
    Promise.all([
      fetch("/api/admin/site-config", { cache: "no-store" }),
      fetch("/api/admin/products", { cache: "no-store" }),
    ])
      .then(async ([configResponse, productsResponse]) => {
        const [configData, productsData] = await Promise.all([configResponse.json(), productsResponse.json()]);
        if (!configResponse.ok) throw new Error(configData.error ?? "دریافت تنظیمات ممکن نشد");
        return { config: configData.config as SiteConfig, products: productsResponse.ok ? productsData.products as Prod[] : null };
      })
      .then(({ config, products }) => {
        if (!live) return;
        setCfg(config);
        if (products) setProds(products);
      })
      .catch((e) => {
        if (live) setMsg({ text: e instanceof Error ? e.message : "ارتباط برقرار نشد", bad: true });
      });
    return () => { live = false; };
  }, []);

  const save = async (body: unknown, ok: string) => {
    setBusy(true); setMsg(null);
    try {
      const res = await fetch("/api/admin/site-config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCfg(data.config); setMsg({ text: ok, bad: false });
    } catch (e) {
      setMsg({ text: e instanceof Error ? e.message : "ذخیره نشد", bad: true });
    } finally { setBusy(false); }
  };

  const set = <K extends keyof SiteConfig>(k: K, v: Partial<SiteConfig[K]>) => setCfg((c) => ({ ...c, [k]: { ...(c[k] as object), ...(v as object) } as SiteConfig[K] }));
  const move = (i: number, d: -1 | 1) => setCfg((c) => { const s = [...c.slides]; const j = i + d; if (j < 0 || j >= s.length) return c; [s[i], s[j]] = [s[j], s[i]]; return { ...c, slides: s }; });
  const patchSlide = (i: number, p: Partial<SlideCfg>) => setCfg((c) => ({ ...c, slides: c.slides.map((s, n) => (n === i ? { ...s, ...p } : s)) }));
  const removeSlide = (i: number) => setCfg((c) => ({ ...c, slides: c.slides.filter((_, n) => n !== i) }));

  const addBanner = () => {
    if (!isSafeImage(nb.desktop) || !isSafeImage(nb.mobile)) return setMsg({ text: "مسیر عکس‌ها باید با /images/ شروع شود؛ مثلاً /images/banners/sale-d.webp", bad: true });
    if (!isSafeHref(nb.href)) return setMsg({ text: "لینک بنر معتبر نیست", bad: true });
    setCfg((c) => ({ ...c, slides: [...c.slides, { id: `custom-${Date.now()}`, enabled: true, href: nb.href, custom: { desktop: nb.desktop, mobile: nb.mobile, alt: nb.alt.trim() || "بنر نقشیران" } }] }));
    setNb({ desktop: "", mobile: "", alt: "", href: "#shop" });
    setMsg({ text: "بنر به انتهای فهرست اضافه شد؛ برای اعمال، «ذخیره‌ی تنظیمات» را بزنید.", bad: false });
  };

  return (
    <main className="wrap ab">
      <div className="panel sc-bar">
        <p className="ab-hint" style={{ margin: 0 }}>همه‌ی تغییرات بعد از «ذخیره‌ی تنظیمات» روی صفحه‌ی اصلی اعمال می‌شود.</p>
        <div className="ab-btns" style={{ gridTemplateColumns: "auto auto" }}>
          <button type="button" className="btn-outline ab-btn" disabled={busy} onClick={() => { if (window.confirm("همه‌ی تنظیمات ظاهر به حالت اولیه برگردد؟")) void save({ reset: true }, "به تنظیمات اولیه برگشت"); }}>بازنشانی</button>
          <button type="button" className="btn-primary ab-btn" disabled={busy} onClick={() => save({ config: cfg }, "تنظیمات ذخیره شد و روی سایت اعمال شد")}>ذخیره‌ی تنظیمات</button>
        </div>
        <p role="status" aria-live="polite" className={`ab-msg ${msg?.bad ? "bad" : ""}`} style={{ gridColumn: "1 / -1", margin: 0 }}>{msg?.text}</p>
      </div>

      <section className="panel sc-sec">
        <h2 className="nq-h">نوار اعلان بالای سایت</h2>
        <label className="sc-check"><input type="checkbox" checked={cfg.announcement.enabled} onChange={(e) => set("announcement", { enabled: e.target.checked })} />نمایش نوار اعلان (دسکتاپ)</label>
        <input className="input-field" maxLength={160} value={cfg.announcement.text} onChange={(e) => set("announcement", { text: e.target.value })} aria-label="متن اعلان" />
      </section>

      <section className="panel sc-sec">
        <h2 className="nq-h">اسلایدر بنرهای صفحه‌ی اصلی</h2>
        <p className="ab-hint">ترتیب را با فلش‌ها عوض کنید، بنرها را خاموش/روشن کنید و لینک هر بنر را تعیین کنید. بنرها با کشیدن انگشت یا ماوس عوض می‌شوند.</p>
        <div className="sc-slides">
          {cfg.slides.map((s, i) => (
            <div key={s.id} className={`sc-slide ${s.enabled ? "" : "is-off"}`}>
              <label className="sc-check"><input type="checkbox" checked={s.enabled} onChange={(e) => patchSlide(i, { enabled: e.target.checked })} /><b>{BUILTIN_SLIDES[s.id]?.label ?? `بنر دلخواه: ${s.custom?.alt}`}</b></label>
              <div className="sc-link">
                <select className="input-field" value={LINKS.some(([v]) => v === s.href) ? s.href : "custom"} onChange={(e) => patchSlide(i, { href: e.target.value === "custom" ? "/" : e.target.value })} aria-label="لینک بنر">
                  {LINKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}<option value="custom">آدرس دلخواه ...</option>
                </select>
                {!LINKS.some(([v]) => v === s.href) && <input className="input-field" dir="ltr" value={s.href} onChange={(e) => patchSlide(i, { href: isSafeHref(e.target.value) ? e.target.value : s.href })} aria-label="آدرس دلخواه" />}
              </div>
              <div className="sc-ctl">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="بالاتر">↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === cfg.slides.length - 1} aria-label="پایین‌تر">↓</button>
                {s.custom && <button type="button" onClick={() => removeSlide(i)} aria-label="حذف بنر" className="del">✕</button>}
              </div>
            </div>
          ))}
        </div>
        <details className="sc-add">
          <summary>افزودن بنر دلخواه</summary>
          <p className="ab-hint">ابتدا عکس‌ها را در گیت‌هاب داخل پوشه‌ی <b dir="ltr">public/images/banners/</b> آپلود کنید (یک عکس پهن برای دسکتاپ با نسبت حدود ۲٫۷ به ۱ و یک عکس برای موبایل با نسبت حدود ۱٫۷ به ۱)، سپس مسیرشان را اینجا بنویسید.</p>
          <div className="ab-two"><input className="input-field" dir="ltr" placeholder="/images/banners/sale-desktop.webp" value={nb.desktop} onChange={(e) => setNb({ ...nb, desktop: e.target.value })} aria-label="عکس دسکتاپ" /><input className="input-field" dir="ltr" placeholder="/images/banners/sale-mobile.webp" value={nb.mobile} onChange={(e) => setNb({ ...nb, mobile: e.target.value })} aria-label="عکس موبایل" /></div>
          <div className="ab-two"><input className="input-field" placeholder="توضیح کوتاه بنر" value={nb.alt} onChange={(e) => setNb({ ...nb, alt: e.target.value })} aria-label="توضیح بنر" /><select className="input-field" value={nb.href} onChange={(e) => setNb({ ...nb, href: e.target.value })} aria-label="لینک">{LINKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <button type="button" className="btn-outline ab-btn" onClick={addBanner}>افزودن به فهرست</button>
        </details>
      </section>

      <section className="panel sc-sec">
        <h2 className="nq-h">کارت «پیشنهاد ویژه» زیر بنر</h2>
        <div className="ab-scope" role="radiogroup" aria-label="حالت پیشنهاد ویژه">
          {([["auto", "خودکار (بیشترین تخفیف)"], ["pick", "انتخاب دستی محصول"], ["off", "نمایش داده نشود"]] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={cfg.spotlight.mode === k} className={cfg.spotlight.mode === k ? "is-on" : ""} onClick={() => set("spotlight", { mode: k })}>{l}</button>)}
        </div>
        {cfg.spotlight.mode === "pick" && (
          <select className="input-field" value={cfg.spotlight.code} onChange={(e) => set("spotlight", { code: Number(e.target.value) })} aria-label="محصول پیشنهاد ویژه">
            <option value={0}>— یک محصول انتخاب کنید —</option>
            {prods.filter((p) => p.isActive && p.stock > 0 && p.price > 0).map((p) => <option key={p.code} value={p.code}>NQ-{String(p.code).padStart(3, "0")} · {p.name.slice(0, 70)}</option>)}
          </select>
        )}
      </section>

      <section className="panel sc-sec">
        <h2 className="nq-h">قطار تخفیف‌های ویژه</h2>
        <label className="sc-check"><input type="checkbox" checked={cfg.rail.enabled} onChange={(e) => set("rail", { enabled: e.target.checked })} />نمایش قطار (محصولات تخفیف‌دار روی ریل)</label>
        <div className="ab-two">
          <input className="input-field" maxLength={60} value={cfg.rail.title} onChange={(e) => set("rail", { title: e.target.value })} aria-label="عنوان لوکوموتیو" />
          <select className="input-field" value={cfg.rail.speed} onChange={(e) => set("rail", { speed: e.target.value as SiteConfig["rail"]["speed"] })} aria-label="سرعت"><option value="slow">خیلی آرام</option><option value="normal">معمولی</option><option value="fast">سریع‌تر</option></select>
        </div>
        <p className="ab-hint">محصولاتی که از تب «مدیریت گروهی» تخفیف می‌گیرند، خودکار روی این قطار قرار می‌گیرند.</p>
      </section>

      <section className="panel sc-sec">
        <h2 className="nq-h">دکمه‌ی شناور «تماس با ما»</h2>
        <p className="ab-hint">دکمه‌ی تماس تلفنی همیشه نمایش داده می‌شود. اگر شماره‌ی واتساپ یا نام کاربری تلگرام را بنویسید، گزینه‌ی آن‌ها هم اضافه می‌شود.</p>
        <div className="ab-two">
          <input className="input-field" dir="ltr" inputMode="tel" placeholder="شماره واتساپ، مثلاً 989131147897" value={cfg.contact.whatsapp} onChange={(e) => set("contact", { whatsapp: e.target.value })} aria-label="شماره واتساپ" />
          <input className="input-field" dir="ltr" placeholder="نام کاربری تلگرام، مثلاً naghshiran" value={cfg.contact.telegram} onChange={(e) => set("contact", { telegram: e.target.value })} aria-label="نام کاربری تلگرام" />
        </div>
      </section>

      <section className="panel sc-sec">
        <h2 className="nq-h">سئو و ایندکس شدن در گوگل</h2>
        <p className="ab-hint">برای تأیید مالکیت سایت در Google Search Console، روش «HTML tag» را انتخاب کنید و فقط مقدار <b dir="ltr">content</b> برچسب را اینجا بنویسید (نه کل برچسب). سپس «ذخیره‌ی تنظیمات» را بزنید و در گوگل «Verify» کنید.</p>
        <input className="input-field" dir="ltr" maxLength={100} placeholder="مثلاً: AbCdEf123_xyz..." value={cfg.seo.googleVerification} onChange={(e) => set("seo", { googleVerification: e.target.value.trim() })} aria-label="کد تأیید گوگل" />
        <textarea className="input-field" rows={3} maxLength={300} placeholder="توضیح صفحه‌ی اصلی در نتایج گوگل (اختیاری؛ حدود ۱۵۰ تا ۱۶۰ حرف بهترین است)" value={cfg.seo.description} onChange={(e) => set("seo", { description: e.target.value })} aria-label="توضیح صفحه اصلی" />
        <p className="ab-hint">نقشه‌ی سایت خودکار در آدرس <b dir="ltr">/sitemap.xml</b> ساخته می‌شود.</p>
      </section>

      <section className="panel sc-sec">
        <h2 className="nq-h">قفسه‌ها و بنرهای تبلیغاتی</h2>
        <label className="sc-check"><input type="checkbox" checked={cfg.shelves.enabled} onChange={(e) => set("shelves", { enabled: e.target.checked })} />قفسه‌ی محصولات هر دسته‌بندی</label>
        {cfg.shelves.enabled && <div className="ab-quick">{[1, 2, 3, 4, 5, 6].map((n) => <button key={n} type="button" className={cfg.shelves.count === n ? "is-on" : ""} onClick={() => set("shelves", { count: n })}>{n.toLocaleString("fa-IR")} قفسه</button>)}</div>}
        <label className="sc-check"><input type="checkbox" checked={cfg.promos.wide} onChange={(e) => set("promos", { wide: e.target.checked })} />بنر بزرگ «نقشیران» (دسکتاپ)</label>
        <label className="sc-check"><input type="checkbox" checked={cfg.promos.pair} onChange={(e) => set("promos", { pair: e.target.checked })} />دو بنر «متر لیزری» و «با نقشیران دقیق‌تر»</label>
      </section>
    </main>
  );
}
