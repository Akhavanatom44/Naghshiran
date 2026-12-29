"use client";

import { useState } from "react";
import Link from "next/link";
import AdminDashboard from "./AdminDashboard";
import SellerProducts from "./SellerProducts";
import SellerMessages from "./SellerMessages";
import AdminBulk from "./AdminBulk";
import AdminSite from "./AdminSite";
import AdminBackup from "./AdminBackup";
import AdminAudit from "./AdminAudit";
import AdminAnalytics from "./AdminAnalytics";
import AdminUsers from "./AdminUsers";
import AdminApiKeys from "./AdminApiKeys";
import Logo from "./Logo";

type Tab = "orders" | "stats" | "products" | "pricing" | "site" | "messages" | "users" | "backup" | "audit" | "security" | "api";

const TABS: { key: Tab; label: string; hint: string; icon: string; group: string }[] = [
  { key: "orders", label: "سفارش‌ها و فیش‌ها", hint: "بررسی سفارش‌ها و رسیدهای پرداخت", icon: "▤", group: "فروش" },
  { key: "stats", label: "آمار و گزارش‌ها", hint: "عملکرد و آمار فروشگاه", icon: "▥", group: "فروش" },
  { key: "products", label: "مدیریت محصولات", hint: "افزودن، ویرایش و بایگانی محصولات", icon: "▦", group: "فروشگاه" },
  { key: "pricing", label: "قیمت و موجودی", hint: "مدیریت گروهی قیمت، تخفیف و موجودی", icon: "٪", group: "فروشگاه" },
  { key: "site", label: "ظاهر و محتوای سایت", hint: "بنرها، قطار تخفیف و تنظیمات ظاهری", icon: "✧", group: "فروشگاه" },
  { key: "messages", label: "پیام به مشتری", hint: "گفت‌وگو و پیام‌های داخلی", icon: "✉", group: "ارتباط با مشتری" },
  { key: "users", label: "کاربران و ادمین‌ها", hint: "حساب‌ها و دسترسی مدیران", icon: "♙", group: "مدیریت سایت" },
  { key: "backup", label: "پشتیبان‌گیری", hint: "نسخه پشتیبان و بازگردانی داده‌ها", icon: "↻", group: "مدیریت سایت" },
  { key: "audit", label: "گزارش امنیتی", hint: "رویدادها و فعالیت‌های مدیریتی", icon: "◇", group: "مدیریت سایت" },
  { key: "api", label: "دسترسی API", hint: "اتصال امن نرم‌افزارها و عامل‌های هوشمند", icon: "⌘", group: "مدیریت سایت" },
  { key: "security", label: "امنیت حساب", hint: "تغییر رمز و محافظت از حساب", icon: "♧", group: "حساب کاربری" },
];

const GROUPS = ["فروش", "فروشگاه", "ارتباط با مشتری", "مدیریت سایت", "حساب کاربری"];

export default function SellerPanel({ name = "", isManager = false }: { name?: string; isManager?: boolean }) {
  const [tab, setTab] = useState<Tab>("orders");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const tabs = TABS.filter(({ key }) => key !== "api" || isManager);
  const active = tabs.find((item) => item.key === tab) ?? tabs[0];

  return (
    <div className="nq-admin-shell" dir="rtl">
      <aside className="nq-admin-sidebar">
        <div className="nq-admin-brand">
          <Logo size={52} />
          <div className="min-w-0">
            <p className="nq-admin-eyebrow">NAGHSHIRAN CONTROL</p>
            <h1>مرکز مدیریت نقشیران</h1>
            <span>مدیریت یکپارچه فروشگاه</span>
          </div>
        </div>
        <div className="nq-admin-profile">
          <span className="nq-admin-avatar">{(name || "م").slice(0, 1)}</span>
          <div className="min-w-0">
            <strong>{name || "مدیر فروشگاه"}</strong>
            <small>{isManager ? "مدیر اصلی سایت" : "عضو تیم مدیریت"}</small>
          </div>
          <span className="nq-admin-online" title="حساب واردشده" />
        </div>
        <nav className="nq-admin-nav" aria-label="بخش‌های مدیریت">
          {GROUPS.map((group) => {
            const items = tabs.filter((item) => item.group === group);
            if (!items.length) return null;
            return <section className="nq-admin-nav-group" key={group}>
              <p>{group}</p>
              {items.map((item) => <button key={item.key} type="button" onClick={() => setTab(item.key)}
                aria-pressed={tab === item.key} className="nq-admin-nav-item">
                <span className="nq-admin-nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="nq-admin-nav-label">{item.label}</span>
                {tab === item.key && <span className="nq-admin-nav-active" />}
              </button>)}
            </section>;
          })}
        </nav>
        <div className="nq-admin-sidebar-footer">
          <Link href="/" className="nq-admin-store-link">↗ مشاهده فروشگاه</Link>
          <span>نسخه مدیریت · نقشیران</span>
        </div>
      </aside>

      <div className="nq-admin-main">
        <header className="nq-admin-topbar">
          <div className="min-w-0">
            <p className="nq-admin-breadcrumb">پنل مدیریت <span>/</span> {active?.group}</p>
            <h2>{active?.label ?? "مدیریت فروشگاه"}</h2>
            <p>{active?.hint}</p>
          </div>
          <div className="nq-admin-top-actions">
            <span className="nq-admin-secure"><span /> اتصال امن</span>
            <Link href="/" className="nq-admin-view-store">مشاهده سایت <span>↗</span></Link>
          </div>
        </header>
        <nav className="nq-admin-mobile-nav" aria-label="دسترسی سریع به بخش‌ها">
          {tabs.map((item) => <button key={item.key} type="button" onClick={() => setTab(item.key)}
            aria-pressed={tab === item.key}>{item.icon} {item.label}</button>)}
        </nav>
        <main className="nq-admin-content">
          <div className="nq-admin-content-inner">
            {tab === "orders" && <AdminDashboard />}
            {tab === "stats" && <AdminAnalytics />}
            {tab === "products" && <SellerProducts />}
            {tab === "pricing" && <AdminBulk />}
            {tab === "site" && <AdminSite />}
            {tab === "messages" && <SellerMessages />}
            {tab === "users" && <AdminUsers />}
            {tab === "backup" && <AdminBackup canRestore />}
            {tab === "audit" && <AdminAudit />}
            {tab === "api" && isManager && <AdminApiKeys />}
            {tab === "security" && (
              <section className="mx-auto max-w-xl py-5">
                <form className="glass-card space-y-4 rounded-3xl p-6 sm:p-8"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    if (busy) return;
                    const form = event.currentTarget;
                    const values = new FormData(form);
                    if (values.get("password") !== values.get("confirm")) {
                      setNotice("تکرار رمز با رمز جدید یکسان نیست");
                      return;
                    }
                    setBusy(true); setNotice("");
                    try {
                      const response = await fetch("/api/admin/password", {
                        method: "POST", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ current: values.get("current"), password: values.get("password") }),
                      });
                      const data = await response.json();
                      if (!response.ok) throw new Error(data.error);
                      form.reset(); setNotice("رمز تغییر کرد. نشست‌های قبلی مدیر باطل شدند.");
                    } catch (error) {
                      setNotice(error instanceof Error ? error.message : "ارتباط برقرار نشد");
                    } finally { setBusy(false); }
                  }}>
                  <p className="nq-admin-eyebrow">ACCOUNT SECURITY</p>
                  <h3 className="text-xl font-black">امنیت حساب مدیریت</h3>
                  <p className="text-sm leading-7 text-[var(--muted)]">برای جلوگیری از دسترسی دیگران، از یک رمز طولانی و منحصربه‌فرد استفاده کنید. تغییر رمز، ورودهای قبلی را باطل می‌کند.</p>
                  <label className="block text-sm">رمز فعلی<input name="current" type="password" autoComplete="current-password" required className="input-field mt-2" /></label>
                  <label className="block text-sm">رمز جدید (حداقل ۱۲ نویسه)<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required className="input-field mt-2" /></label>
                  <label className="block text-sm">تکرار رمز جدید<input name="confirm" type="password" autoComplete="new-password" required className="input-field mt-2" /></label>
                  <p role="status" className="text-sm text-[var(--brand-ink)]">{notice}</p>
                  <button disabled={busy} className="btn-primary w-full rounded-xl py-3">{busy ? "در حال ذخیره..." : "تغییر رمز"}</button>
                </form>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
