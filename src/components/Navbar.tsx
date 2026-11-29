"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import MessageLink from "@/components/MessageLink";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { CartIcon, PhoneIcon, UserIcon } from "@/components/icons";
import { STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const links = [
  { href: "/", label: "فروشگاه" },
  { href: "/#special-offers", label: "تخفیف‌های ویژه" },
  { href: "/orders", label: "سفارش‌های من" },
];

export default function Navbar() {
  const { totalCount, clearCart, showToast } = useCart();
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `/?q=${encodeURIComponent(term)}#shop` : "/#shop");
  };

  return (
    <header className="sticky top-0 z-50 bg-[var(--surface)] shadow-[0_1px_0_var(--border),0_6px_18px_-12px_rgba(0,0,0,.3)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Logo size={40} />
          <span className="text-xl font-black text-[#ef394e]">نقشیران</span>
        </Link>

        <form onSubmit={search} role="search" className="order-last w-full sm:order-none sm:w-auto sm:flex-1">
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label="جست‌وجو در فروشگاه" placeholder="جست‌وجوی نام، مدل یا کد محصول..." className="dk-input !rounded-xl" />
        </form>

        <div className="mr-auto flex items-center gap-1.5 sm:mr-0">
          {user?.isAdmin && (
            <Link href="/admin" className="rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-black text-[#ef394e]">پنل فروشگاه</Link>
          )}
          {user && <MessageLink />}
          <ThemeToggle />
          <Link href="/cart" aria-label="سبد خرید" className="relative grid h-11 w-11 place-items-center rounded-xl text-[var(--ink)] transition hover:bg-[var(--surface-2)]">
            <CartIcon className="h-6 w-6" />
            {totalCount > 0 && (
              <span key={totalCount} className="badge-bump absolute -left-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#ef394e] px-1 text-[11px] font-black text-[#fff]">
                {totalCount.toLocaleString("fa-IR")}
              </span>
            )}
          </Link>
          <div className="hidden items-center gap-1.5 md:flex">
            {!loading && !user && (
              <>
                <Link href="/login" className="btn-outline rounded-xl px-4 py-2.5 text-sm">ورود</Link>
                <Link href="/register" className="btn-primary rounded-xl px-4 py-2.5 text-sm">ثبت‌نام</Link>
              </>
            )}
            {!loading && user && (
              <>
                <Link href="/account" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--surface-2)]">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#ef394e] text-xs font-black text-[#fff]">{(user.fullName || user.username).slice(0, 1)}</span>
                  {user.fullName || user.username}
                </Link>
                <button
                  onClick={async () => {
                    try { await logout(); clearCart(); router.push("/"); router.refresh(); } catch { showToast("خروج انجام نشد؛ دوباره تلاش کنید"); }
                  }}
                  className="rounded-xl px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-500/10"
                >خروج</button>
              </>
            )}
          </div>
          <Link href={user ? "/account" : "/login"} aria-label="حساب کاربری" className="grid h-11 w-11 place-items-center rounded-xl text-[var(--ink)] hover:bg-[var(--surface-2)] md:hidden">
            <UserIcon className="h-6 w-6" />
          </Link>
        </div>
      </div>

      <nav className="hidden border-t border-[var(--surface-2)] md:block" aria-label="پیمایش اصلی">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-6 py-1">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-lg px-3.5 py-2 text-[13px] font-bold transition ${pathname === l.href ? "text-[#ef394e]" : "text-[var(--muted)] hover:text-[#ef394e]"}`}>{l.label}</Link>
          ))}
          <a href={STORE_PHONE_TEL} dir="ltr" className="mr-auto flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-bold text-[var(--muted)] hover:text-[#ef394e]">
            <PhoneIcon className="h-4 w-4" />{STORE_PHONE_DISPLAY}
          </a>
        </div>
      </nav>
    </header>
  );
}
