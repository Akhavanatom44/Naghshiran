"use client";

import { useEffect, useState } from "react";

type Data = {
  since: number;
  trackingSince: number | null;
  totals: { views: number; visitors: number; productViews: number; clicks: number; adds: number; orders: number; approvedOrders: number };
  sources: { source: string; visitors: number; views: number }[];
  pages: { path: string; views: number; visitors: number }[];
  googlePages: { path: string; views: number; visitors: number }[];
  products: { code: number; name: string; views: number; clicks: number; adds: number; visitors: number }[];
  devices: { device: string; visitors: number }[];
  buckets: { start: number; views: number; visitors: number }[];
};

const RANGES = [
  ["hour", "۱ ساعت اخیر"],
  ["day", "۲۴ ساعت"],
  ["week", "۷ روز"],
  ["month", "۳۰ روز"],
  ["all", "کل"],
] as const;
const SOURCES: Record<string, string> = {
  google: "گوگل",
  search: "سایر موتورهای جستجو",
  instagram: "اینستاگرام",
  telegram: "تلگرام",
  whatsapp: "واتساپ",
  social: "شبکه‌های اجتماعی",
  referral: "سایت‌های دیگر",
  direct: "مستقیم / بوکمارک",
};
const DEVICES: Record<string, string> = { mobile: "موبایل", desktop: "دسکتاپ", tablet: "تبلت" };
const n = (v: number) => (v ?? 0).toLocaleString("fa-IR");

function pageName(path: string) {
  if (path === "/") return "صفحه اصلی";
  const p = path.match(/^\/products\/(\d+)/);
  return p ? `محصول ${Number(p[1]).toLocaleString("fa-IR")}` : decodeURIComponent(path).slice(0, 60);
}

function Kpi({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="glass-card rounded-2xl p-4">
      <p className="text-[11px] font-bold text-[var(--muted)]">{label}</p>
      <p className="mt-1 text-2xl font-black text-[var(--ink)]">{n(value)}</p>
      {hint && <p className="mt-0.5 text-[10px] text-[var(--muted)]">{hint}</p>}
    </div>
  );
}

function Chart({ buckets, range }: { buckets: Data["buckets"]; range: string }) {
  const max = Math.max(1, ...buckets.map((b) => b.views));
  const label = (t: number) =>
    range === "hour" || range === "day"
      ? new Date(t).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })
      : new Date(t).toLocaleDateString("fa-IR", { month: "short", day: "numeric" });
  return (
    <div>
      <div className="flex h-36 items-end gap-1" dir="ltr">
        {buckets.map((b, i) => (
          <div key={i} className="group relative flex h-full flex-1 items-end" title={`${label(b.start)} — ${n(b.views)} بازدید، ${n(b.visitors)} بازدیدکننده`}>
            <div className="w-full rounded-t bg-[var(--rose-solid)]/80 transition group-hover:bg-[var(--rose-solid)]" style={{ height: `${Math.max(b.views ? 4 : 0, (b.views / max) * 100)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-[var(--muted)]" dir="ltr">
        <span>{label(buckets[0].start)}</span>
        <span>{label(buckets[buckets.length - 1].start)}</span>
      </div>
    </div>
  );
}

function Table({ title, rows, head }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <section className="glass-card rounded-2xl p-5">
      <h3 className="mb-3 text-sm font-black text-[var(--ink)]">{title}</h3>
      {!rows.length ? (
        <p className="text-xs text-[var(--muted)]">داده‌ای در این بازه نیست.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                {head.map((h) => (
                  <th key={h} className="p-2 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-[var(--border)]/60 text-[var(--ink)]">
                  {r.map((c, j) => (
                    <td key={j} className={`p-2 ${j === 0 ? "font-bold" : ""}`}>{typeof c === "number" ? n(c) : c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default function AdminAnalytics() {
  const [range, setRange] = useState<(typeof RANGES)[number][0]>("day");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    setError("");
    fetch(`/api/admin/analytics?range=${range}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        if (live) setData(d);
      })
      .catch((e) => live && setError(e instanceof Error ? e.message : "خطا"));
    return () => {
      live = false;
    };
  }, [range]);

  const google = data?.sources.find((s) => s.source === "google");
  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black text-[var(--ink)]">آمار بازدید سایت</h2>
        <div className="flex flex-wrap gap-1.5">
          {RANGES.map(([key, label]) => (
            <button key={key} type="button" onClick={() => setRange(key)} aria-pressed={range === key} className="admin-tab">
              {label}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="text-sm text-[var(--rose-deep)]">{error}</p>}
      {!data && !error && <p className="text-sm text-[var(--muted)]">در حال بارگذاری...</p>}
      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Kpi label="بازدیدکننده (یکتا)" value={data.totals.visitors} />
            <Kpi label="بازدید صفحه" value={data.totals.views} />
            <Kpi label="ورود از گوگل" value={google?.visitors ?? 0} hint="بازدیدکننده یکتا" />
            <Kpi label="بازدید صفحه‌ی محصول" value={data.totals.productViews} />
            <Kpi label="کلیک روی محصول در فهرست‌ها" value={data.totals.clicks} />
            <Kpi label="افزودن به سبد" value={data.totals.adds} />
            <Kpi label="سفارش ثبت‌شده" value={data.totals.orders} />
            <Kpi label="سفارش تأییدشده" value={data.totals.approvedOrders} />
          </div>

          <section className="glass-card rounded-2xl p-5">
            <h3 className="mb-3 text-sm font-black text-[var(--ink)]">روند بازدید</h3>
            <Chart buckets={data.buckets} range={range} />
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <Table
              title="بازدیدکننده‌ها از کجا آمده‌اند؟"
              head={["منبع", "بازدیدکننده", "بازدید"]}
              rows={data.sources.map((s) => [SOURCES[s.source] ?? s.source, s.visitors, s.views])}
            />
            <Table
              title="صفحاتی که کاربران گوگل دیده‌اند"
              head={["صفحه", "بازدید", "بازدیدکننده"]}
              rows={data.googlePages.map((p) => [pageName(p.path), p.views, p.visitors])}
            />
            <Table
              title="محصولات پربازدید و پرکلیک"
              head={["محصول", "بازدید", "کلیک", "سبد", "بازدیدکننده"]}
              rows={data.products.map((p) => [p.name, p.views, p.clicks, p.adds, p.visitors])}
            />
            <Table
              title="پربازدیدترین صفحات"
              head={["صفحه", "بازدید", "بازدیدکننده"]}
              rows={data.pages.map((p) => [pageName(p.path), p.views, p.visitors])}
            />
            <Table
              title="نوع دستگاه"
              head={["دستگاه", "بازدیدکننده"]}
              rows={data.devices.map((d) => [DEVICES[d.device] ?? d.device, d.visitors])}
            />
          </div>

          <p className="rounded-xl bg-[var(--gold-soft)] p-3 text-xs leading-6 text-[var(--ink)]">
            این آمار از خود سایت ثبت می‌شود (بدون ذخیره IP و بدون کوکی تبلیغاتی). ثبت آمار از زمان به‌روزرسانی شروع شده
            {data.trackingSince ? ` (اولین رکورد: ${new Date(data.trackingSince).toLocaleString("fa-IR")})` : ""}.
            «ورود از گوگل» یعنی بازدیدکننده‌ای که با کلیک روی نتیجه‌ی گوگل آمده؛ تعداد نمایش در نتایج گوگل و عبارت‌های جستجو فقط در Google Search Console دیده می‌شود.
            ربات‌ها و بازدید خود مدیران/ادمین‌ها شمارش نمی‌شود.
          </p>
        </>
      )}
    </main>
  );
}
