"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Account = { id: number; username: string; fullName: string | null; phone: string | null; isAdmin: boolean; createdAt: number };

export default function AdminUsers() {
  const [list, setList] = useState<Account[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setList(data.users);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "ارتباط برقرار نشد");
    }
  }, []);
  useEffect(() => {
    let live = true;
    fetch("/api/admin/users")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "دریافت کاربران ممکن نشد");
        return data.users as Account[];
      })
      .then((users) => {
        if (!live) return;
        setList(users);
        setError("");
      })
      .catch((e) => {
        if (live) setError(e instanceof Error ? e.message : "ارتباط برقرار نشد");
      });
    return () => { live = false; };
  }, []);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? list.filter((u) => `${u.username} ${u.fullName ?? ""} ${u.phone ?? ""}`.toLowerCase().includes(term)) : list;
  }, [list, q]);

  const toggle = async (u: Account) => {
    if (!confirm(u.isAdmin ? `دسترسی مدیریت «${u.username}» برداشته شود؟` : `«${u.username}» ادمین شود؟ او به همه بخش‌های پنل دسترسی خواهد داشت.`)) return;
    setBusyId(u.id);
    try {
      const res = await fetch("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: u.id, isAdmin: !u.isAdmin }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "ارتباط برقرار نشد");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-black text-[var(--ink)]">کاربران و ادمین‌ها <span className="text-sm font-bold text-[var(--muted)]">({list.length.toLocaleString("fa-IR")})</span></h2>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جست‌وجوی نام، نام کاربری یا شماره" className="input-field max-w-xs" aria-label="جست‌وجوی کاربران" />
      </div>
      {error && <p className="mb-3 text-sm text-[var(--brand-ink)]">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-[var(--surface-2)] text-xs text-[var(--muted)]">
            <tr><th className="p-3 text-start">نام</th><th className="p-3 text-start">نام کاربری</th><th className="p-3 text-start">شماره موبایل</th><th className="p-3 text-start">عضویت</th><th className="p-3 text-start">دسترسی</th></tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.id} className="border-t border-[var(--border)] text-[var(--ink)]">
                <td className="p-3 font-bold">{u.fullName || "—"}</td>
                <td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{u.username}</td>
                <td className="p-3" dir="ltr" style={{ textAlign: "right" }}>{u.phone || "—"}</td>
                <td className="p-3 text-xs text-[var(--muted)]">{new Date(u.createdAt).toLocaleDateString("fa-IR")}</td>
                <td className="p-3">
                  <button type="button" disabled={busyId === u.id} onClick={() => toggle(u)} className={`rounded-lg px-3 py-1.5 text-xs font-black ${u.isAdmin ? "bg-[var(--brand)] text-[#0b1730]" : "bg-[var(--surface-2)] text-[var(--muted)]"}`}>
                    {u.isAdmin ? "ادمین" : "مشتری"}
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-[var(--muted)]">کاربری پیدا نشد</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}
