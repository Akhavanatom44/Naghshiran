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

const TABS: { key: Tab; label: string }[] = [
  { key: "orders", label: "سفارش‌ها و فیش‌ها" },
  { key: "stats", label: "آمار بازدید" },
  { key: "products", label: "مدیریت محصولات" },
  { key: "pricing", label: "مدیریت گروهی (قیمت، تخفیف، موجودی)" },
  { key: "site", label: "ظاهر سایت (بنر، قطار تخفیف ...)" },
  { key: "messages", label: "پیام به مشتری" },
  { key: "users", label: "کاربران و ادمین‌ها" },
  { key: "backup", label: "پشتیبان‌گیری و بازگردانی" },
  { key: "audit", label: "گزارش امنیتی" },
  { key: "security", label: "امنیت حساب" },
  { key: "api", label: "دسترسی API" },
];

export default function SellerPanel({ name = "", isManager = false }: { name?: string; isManager?: boolean }) {
  const [tab, setTab] = useState<Tab>("orders");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <>
      <div className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Logo size={48} />
              <div>
                <p className="text-[11px] font-bold text-[var(--muted)]">فضای مدیریت نقشیران</p>
                <h1 className="text-xl font-black text-[var(--ink)] sm:text-2xl">پنل مدیریت فروشگاه</h1>
                {name && <p className="mt-0.5 text-[11px] text-[var(--muted)]">خوش آمدید، {name}</p>}
              </div>
            </div>
            <Link href="/" className="btn-outline rounded-xl px-3.5 py-2.5 text-xs font-bold">مشاهده فروشگاه</Link>
          </div>
          <nav aria-label="بخش‌های پنل مدیریت" className="mt-5 flex gap-1 overflow-x-auto pb-2">
            {TABS.filter(({ key }) => key !== "api" || isManager).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                aria-pressed={tab === key}
                className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab === key ? "bg-[var(--brand)] text-[#0b1730]" : "text-[var(--muted)] hover:bg-[var(--brand-soft)] hover:text-[var(--ink)]"}`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>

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
        <main className="mx-auto max-w-xl px-4 py-8">
          <form
            className="glass-card space-y-4 rounded-2xl p-6"
            onSubmit={async (event) => {
              event.preventDefault();
              if (busy) return;
              const form = event.currentTarget;
              const values = new FormData(form);
              if (values.get("password") !== values.get("confirm")) {
                setNotice("تکرار رمز با رمز جدید یکسان نیست");
                return;
              }
              setBusy(true);
              setNotice("");
              try {
                const response = await fetch("/api/admin/password", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    current: values.get("current"),
                    password: values.get("password"),
                  }),
                });
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                form.reset();
                setNotice("رمز تغییر کرد. نشست‌های قبلی مدیر باطل شدند.");
              } catch (error) {
                setNotice(error instanceof Error ? error.message : "ارتباط برقرار نشد");
              } finally {
                setBusy(false);
              }
            }}
          >
            <h2 className="text-lg font-black">تغییر رمز حساب مدیریت</h2>
            <p className="text-sm leading-7 text-[var(--brand-ink)]">
              برای جلوگیری از دسترسی دیگران، از یک رمز طولانی و منحصربه‌فرد استفاده کنید. تغییر رمز، ورودهای قبلی را باطل می‌کند.
            </p>
            <label className="block text-sm">
              رمز فعلی
              <input name="current" type="password" autoComplete="current-password" required className="input-field mt-2" />
            </label>
            <label className="block text-sm">
              رمز جدید (حداقل ۱۲ نویسه)
              <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required className="input-field mt-2" />
            </label>
            <label className="block text-sm">
              تکرار رمز جدید
              <input name="confirm" type="password" autoComplete="new-password" required className="input-field mt-2" />
            </label>
            <p role="status" className="text-sm text-[var(--brand-ink)]">{notice}</p>
            <button disabled={busy} className="btn-primary w-full rounded-xl py-3">
              {busy ? "در حال ذخیره..." : "تغییر رمز"}
            </button>
          </form>
        </main>
      )}
    </>
  );
}
