"use client";

import { useEffect, useState, type FormEvent } from "react";

type ApiKey = {
  id: number;
  label: string;
  tokenPrefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
};

function dateLabel(value: string | null) {
  return value ? new Date(value).toLocaleDateString("fa-IR") : "—";
}

export default function AdminApiKeys() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [label, setLabel] = useState("اتصال مدیریت");
  const [expiresInDays, setExpiresInDays] = useState("90");
  const [newToken, setNewToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/api-keys", { cache: "no-store" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "دریافت کلیدها انجام نشد");
      setKeys(Array.isArray(data.keys) ? data.keys : []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "دریافت کلیدها انجام نشد");
    } finally { setLoading(false); }
  }

  useEffect(() => {
    // Initial request synchronizes the key list with the authenticated admin API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  async function create(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(""); setNotice(""); setNewToken("");
    try {
      const response = await fetch("/api/admin/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, expiresInDays: expiresInDays === "never" ? null : Number(expiresInDays) }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "ساخت کلید انجام نشد");
      setNewToken(data.token);
      setNotice("کلید ساخته شد. همین حالا آن را کپی و در محل امن ذخیره کنید؛ بعداً قابل مشاهده نیست.");
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "ساخت کلید انجام نشد"); }
    finally { setBusy(false); }
  }

  async function revoke(id: number) {
    if (busy || !window.confirm("این کلید فوراً از دسترس خارج شود؟")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/api-keys", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "لغو کلید انجام نشد");
      setNotice("کلید API لغو شد.");
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "لغو کلید انجام نشد"); }
    finally { setBusy(false); }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <section className="glass-card rounded-3xl p-5 sm:p-7">
        <p className="text-xs font-bold text-[var(--brand-ink)]">اتصال نرم‌افزارها و اتوماسیون‌ها</p>
        <h2 className="mt-2 text-2xl font-black">مدیریت کلیدهای API</h2>
        <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
          کلیدها دسترسی مدیریتی کامل به APIهای مدیریت فروشگاه دارند.
          <a href="https://github.com/Akhavanatom44/Naghshiran/blob/main/docs/ADMIN_API_FA.md" target="_blank" rel="noreferrer" className="mt-2 inline-flex text-sm font-bold underline underline-offset-4">مطالعه و کپی مستندات کامل API برای LLMها</a> آن‌ها را فقط در سرور خود نگه دارید؛ داخل مرورگر عمومی، اپلیکیشن موبایل یا مخزن GitHub قرار ندهید.
        </p>
        <form onSubmit={create} className="mt-6 grid gap-3 rounded-2xl border border-[var(--border)] p-4 sm:grid-cols-[1fr_180px_auto] sm:items-end">
          <label className="block text-sm font-bold">نام اتصال
            <input className="input-field mt-2" value={label} onChange={(event) => setLabel(event.target.value)} minLength={2} maxLength={80} required />
          </label>
          <label className="block text-sm font-bold">اعتبار
            <select className="input-field mt-2" value={expiresInDays} onChange={(event) => setExpiresInDays(event.target.value)}>
              <option value="30">۳۰ روز</option><option value="90">۹۰ روز</option><option value="180">۱۸۰ روز</option><option value="365">یک سال</option><option value="never">بدون انقضا</option>
            </select>
          </label>
          <button disabled={busy || label.trim().length < 2} className="btn-primary rounded-xl px-5 py-3 text-sm">{busy ? "در حال انجام..." : "ساخت کلید جدید"}</button>
        </form>
        {error && <p role="alert" className="mt-4 text-sm text-rose-500">{error}</p>}
        {notice && <p role="status" className="mt-4 text-sm text-emerald-600">{notice}</p>}
        {newToken && (
          <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4">
            <p className="text-sm font-black">کلید جدید — فقط همین یک‌بار نمایش داده می‌شود</p>
            <code dir="ltr" className="mt-3 block overflow-x-auto rounded-xl bg-black/10 p-3 text-xs">{newToken}</code>
            <button type="button" className="btn-outline mt-3 rounded-xl px-4 py-2 text-sm" onClick={() => void navigator.clipboard.writeText(newToken)}>کپی کلید</button>
          </div>
        )}
      </section>

      <section className="glass-card mt-5 rounded-3xl p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-black">کلیدهای ثبت‌شده</h3>
          <button type="button" className="btn-outline rounded-xl px-3 py-2 text-xs" onClick={() => void load()}>به‌روزرسانی</button>
        </div>
        {loading ? <p className="py-8 text-center text-sm text-[var(--muted)]">در حال دریافت...</p> : keys.length === 0 ? <p className="py-8 text-center text-sm text-[var(--muted)]">هنوز کلیدی ساخته نشده است.</p> : (
          <div className="mt-4 grid gap-3">
            {keys.map((key) => (
              <article key={key.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] p-4">
                <div className="min-w-0">
                  <p className="font-bold">{key.label} {key.revokedAt && <span className="text-xs text-rose-500">لغوشده</span>}</p>
                  <code dir="ltr" className="text-xs text-[var(--muted)]">{key.tokenPrefix}••••••</code>
                  <p className="mt-1 text-xs leading-6 text-[var(--muted)]">ساخت: {dateLabel(key.createdAt)} · آخرین استفاده: {dateLabel(key.lastUsedAt)} · انقضا: {dateLabel(key.expiresAt)}</p>
                </div>
                {!key.revokedAt && <button type="button" disabled={busy} onClick={() => void revoke(key.id)} className="rounded-xl border border-rose-500/30 px-3 py-2 text-xs font-bold text-rose-500">لغو دسترسی</button>}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
