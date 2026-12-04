"use client";

import { useEffect, useState } from "react";

type Event = { id: number; username: string; action: string; detail: string; ip: string; createdAt: number };
const LABELS: Record<string, string> = {
  "login.ok": "ورود موفق",
  "login.failed": "تلاش ناموفق ورود",
  "password.changed": "تغییر رمز",
  "settings.saved": "ذخیره‌ی اطلاعات فروشگاه",
  "seo.saved": "ذخیره‌ی تنظیمات سئو",
  "backup.download": "دانلود پشتیبان",
  "backup.restore": "بازگردانی پشتیبان",
};

export default function AdminAudit() {
  const [events, setEvents] = useState<Event[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/audit")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setEvents(d.events);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "خطا"));
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-black text-[var(--ink)]">گزارش رویدادهای امنیتی</h2>
        <p className="mt-1 text-xs leading-6 text-[var(--muted)]">آخرین ۲۰۰ رویداد حساس مدیران: ورودها (موفق و ناموفق)، تغییر رمز، پشتیبان‌گیری و بازگردانی.</p>
        {error && <p className="mt-4 text-sm text-[var(--rose-deep)]">{error}</p>}
        {!events && !error && <p className="mt-4 text-sm text-[var(--muted)]">در حال بارگذاری...</p>}
        {events && !events.length && <p className="mt-4 text-sm text-[var(--muted)]">هنوز رویدادی ثبت نشده است.</p>}
        {events && events.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--muted)]">
                  <th className="p-2">زمان</th>
                  <th className="p-2">کاربر</th>
                  <th className="p-2">رویداد</th>
                  <th className="p-2">جزئیات</th>
                  <th className="p-2">IP</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.id} className="border-b border-[var(--border)]/60 text-[var(--ink)]">
                    <td className="whitespace-nowrap p-2">{new Date(e.createdAt).toLocaleString("fa-IR")}</td>
                    <td className="p-2" dir="ltr">{e.username}</td>
                    <td className={`p-2 font-bold ${e.action === "login.failed" ? "text-[var(--rose-deep)]" : ""}`}>{LABELS[e.action] ?? e.action}</td>
                    <td className="p-2 text-[var(--muted)]">{e.detail}</td>
                    <td className="p-2" dir="ltr">{e.ip || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
