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
  { href: "/", label: "خانه" },
  { href: "/#shop", label: "فروشگاه" },
  { href: "/#categories", label: "دسته‌بندی‌ها" },
  { href: "/#special-offers", label: "تخفیف‌های ویژه" },
  { href: "/orders", label: "سفارش‌های من" },
  { href: "/#contact", label: "تماس با ما" },
];

const SearchIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={className} aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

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
    <>
      <div className="nq-top hidden sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-1.5">
          <span className="flex items-center gap-2"><span className="dk-pulse" />ارسال به سراسر کشور · تحویل حضوری در اصفهان · ضمانت اصالت کالا</span>
          <a href={STORE_PHONE_TEL} dir="ltr" className="flex items-center gap-2"><PhoneIcon className="h-3.5 w-3.5 text-[var(--brand)]" />{STORE_PHONE_DISPLAY}</a>
        </div>
      </div>

      <header className="nq-header">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-6">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="نقشیران؛ صفحه اصلی">
            <Logo size={46} />
            <span className="leading-tight">
              <span className="block text-xl font-black text-[var(--ink)]">نقشیران</span>
              <span className="hidden text-[10px] font-bold tracking-wide text-[var(--brand-ink)] sm:block">تجهیزات مهندسی نقشه‌برداری</span>
            </span>
          </Link>

          <form onSubmit={search} role="search" className="nq-search order-last w-full lg:order-none lg:w-auto lg:flex-1">
            <input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label="جست‌وجو در فروشگاه" placeholder="توتال استیشن، GNSS، تراز، سه‌پایه ..." />
            <button type="submit" aria-label="جست‌وجو"><SearchIcon /></button>
          </form>

          <div className="mr-auto flex items-center gap-1 sm:gap-1.5 lg:mr-0">
            {user?.isAdmin && <Link href="/admin" className="rounded-xl bg-[var(--brand-soft)] px-3 py-2 text-xs font-black text-[var(--brand-ink)]">پنل مدیریت</Link>}
            {user && <MessageLink />}
            <ThemeToggle />
            <Link href="/cart" aria-label="سبد خرید" className="nq-icon-btn">
              <CartIcon className="h-6 w-6" />
              {totalCount > 0 && (
                <span key={totalCount} className="badge-bump absolute -left-0.5 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--brand)] px-1 text-[11px] font-black text-[#0b1730]">{totalCount.toLocaleString("fa-IR")}</span>
              )}
            </Link>

            <div className="mr-1 hidden items-center md:flex">
              {!loading && !user && (
                <div className="nq-auth">
                  <Link href="/login"><UserIcon className="h-4 w-4" />ورود</Link>
                  <Link href="/register" className="nq-auth-go">
                    ثبت‌نام رایگان
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
                  </Link>
                </div>
              )}
              {!loading && user && (
                <div className="nq-auth">
                  <Link href="/account">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--brand)] text-xs font-black text-[#0b1730]">{(user.fullName || user.username).slice(0, 1)}</span>
                    {user.fullName || user.username}
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      try { await logout(); clearCart(); router.push("/"); router.refresh(); } catch { showToast("خروج انجام نشد؛ دوباره تلاش کنید"); }
                    }}
                    className="!text-rose-300"
                  >خروج</button>
                </div>
              )}
            </div>
            <Link href={user ? "/account" : "/login"} aria-label="حساب کاربری" className="nq-icon-btn md:hidden"><UserIcon className="h-6 w-6" /></Link>
          </div>
        </div>

        <nav className="hidden border-t border-[var(--border)] lg:block" aria-label="پیمایش اصلی">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-6">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={`nq-link ${pathname === l.href ? "is-on" : ""}`}>{l.label}</Link>
            ))}
          </div>
        </nav>
      </header>
    </>
  );
}
