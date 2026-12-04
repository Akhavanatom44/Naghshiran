"use client";

import { useEffect, useRef, useState } from "react";

const LABELS: Record<string, string> = {
  users: "کاربران و ادمین‌ها",
  products: "محصولات",
  product_images: "عکس‌های محصولات",
  orders: "سفارش‌ها",
  order_items: "اقلام سفارش",
  order_submissions: "فیش‌های پرداخت",
  messages: "پیام‌ها",
  app_settings: "تنظیمات",
  admin_audit_log: "گزارش امنیتی",
  analytics_events: "آمار بازدید",
};

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export default function AdminBackup({ canRestore = false }: { canRestore?: boolean }) {
  const [last, setLast] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const loadInfo = () =>
    fetch("/api/admin/backup?info=1")
      .then((r) => r.json())
      .then((d) => {
        setLast(d.lastBackupAt ?? null);
        setCounts(d.counts ?? null);
      })
      .catch(() => {});
  useEffect(() => {
    loadInfo();
  }, []);

  async function backupNow(prefix = "naghshiran-backup") {
    const response = await fetch("/api/admin/backup");
    if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? "تهیه‌ی پشتیبان ممکن نشد");
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    download(await response.blob(), `${prefix}-${stamp}.json`);
    loadInfo();
  }

  async function onBackup() {
    setBusy(true);
    setNotice(null);
    try {
      await backupNow();
      setNotice({ ok: true, text: "فایل پشتیبان دانلود شد. آن را در جای امن نگه دارید." });
    } catch (e) {
      setNotice({ ok: false, text: e instanceof Error ? e.message : "خطا" });
    } finally {
      setBusy(false);
    }
  }

  async function onRestore() {
    if (!file || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      if (file.size > 40 * 1024 * 1024) throw new Error("حجم فایل بیش از حد مجاز است");
      let backup: unknown;
      try {
        backup = JSON.parse(await file.text());
      } catch {
        throw new Error("فایل انتخاب‌شده JSON معتبر نیست");
      }
      // Safety net: keep a copy of the current data before replacing it.
      await backupNow("naghshiran-BEFORE-restore");
      const response = await fetch("/api/admin/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backup, password, confirm }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "بازگردانی انجام نشد");
      setNotice({
        ok: true,
        text: `بازگردانی کامل شد (${data.rows} ردیف از ${data.tables} جدول). صفحه تا چند ثانیه‌ی دیگر دوباره بارگذاری می‌شود.`,
      });
      setFile(null);
      setPassword("");
      setConfirm("");
      if (input.current) input.current.value = "";
      setTimeout(() => location.reload(), 2500);
    } catch (e) {
      setNotice({ ok: false, text: e instanceof Error ? e.message : "خطا" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <section className="glass-card space-y-3 rounded-2xl p-6">
        <h2 className="text-lg font-black text-[var(--ink)]">پشتیبان‌گیری کامل</h2>
        <p className="text-sm leading-7 text-[var(--muted)]">
          همه‌ی دیتابیس سایت (محصولات و عکس‌ها، قیمت‌ها، تنظیمات، سفارش‌ها و فیش‌ها، کاربران و ادمین‌ها و دسترسی‌ها، پیام‌ها، نظرات، سود علی، گزارش امنیتی و آمار بازدید) در یک فایل JSON دانلود می‌شود. فقط دو چیز عمداً داخل فایل نیست: کلید امضای نشست‌ها و کلید تأیید دو مرحله‌ای (تا لو رفتن فایل، امنیت را خراب نکند).
        </p>
        {counts && (
          <ul className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
            {Object.entries(LABELS).map(([key, label]) => (
              <li key={key} className="rounded-lg bg-[var(--surface-2)] px-3 py-2 text-[var(--ink)]">
                {label}: <b>{(counts[key] ?? 0).toLocaleString("fa-IR")}</b>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs font-bold text-[var(--muted)]">
          آخرین پشتیبان: {last ? new Date(last).toLocaleString("fa-IR") : "هنوز گرفته نشده"}
        </p>
        <button onClick={onBackup} disabled={busy} className="btn-primary rounded-xl px-6 py-3 text-sm">
          {busy ? "در حال انجام..." : "دانلود فایل پشتیبان"}
        </button>
        <p className="rounded-xl bg-[var(--gold-soft)] p-3 text-xs leading-6 text-[var(--ink)]">
          این فایل شامل اطلاعات حساس (هش رمزها، شماره‌ها، آدرس‌ها و تصویر فیش‌ها) است؛ آن را در اختیار دیگران نگذارید و روی ایمیل یا پیام‌رسان عمومی نفرستید.
        </p>
      </section>

      {canRestore && <section className="glass-card space-y-4 rounded-2xl p-6">
        <h2 className="text-lg font-black text-[var(--ink)]">بازگردانی از فایل پشتیبان</h2>
        <p className="text-sm leading-7 text-[var(--rose-deep)]">
          با بازگردانی، همه‌ی اطلاعات فعلی سایت با محتوای فایل جایگزین می‌شود. پیش از جایگزینی، یک نسخه از وضعیت فعلی هم به‌طور خودکار دانلود می‌شود. اگر در میانه‌ی کار خطایی رخ دهد، هیچ تغییری اعمال نمی‌شود.
        </p>
        <label className="block text-sm">
          فایل پشتیبان (.json)
          <input
            ref={input}
            type="file"
            accept="application/json,.json"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="input-field mt-2"
          />
        </label>
        <label className="block text-sm">
          رمز حساب شما (برای تأیید هویت)
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field mt-2" />
        </label>
        <label className="block text-sm">
          برای تأیید، کلمه‌ی «بازگردانی» را بنویسید
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="input-field mt-2" />
        </label>
        <button
          onClick={onRestore}
          disabled={busy || !file || !password || confirm !== "بازگردانی"}
          className="btn-primary w-full rounded-xl py-3 text-sm disabled:opacity-50"
        >
          {busy ? "در حال بازگردانی..." : "بازگردانی اطلاعات از این فایل"}
        </button>
      </section>}

      {notice && (
        <p role="status" className={`rounded-xl p-3 text-sm font-bold ${notice.ok ? "bg-[var(--gold-soft)] text-[var(--ink)]" : "bg-[var(--rose-soft)] text-[var(--rose-deep)]"}`}>
          {notice.text}
        </p>
      )}
    </main>
  );
}
