"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import MessageLink from "@/components/MessageLink";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SearchBox from "@/components/SearchBox";
import MegaMenu, { type MegaCategory } from "@/components/MegaMenu";
import { useFavorites } from "@/lib/shop-store";
import { CartIcon, PhoneIcon, UserIcon } from "@/components/icons";
import { STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const links = [
  { href: "/", label: "خانه" },
  { href: "/#shop", label: "فروشگاه" },
  { href: "/#special-offers", label: "تخفیف‌های ویژه" },
  { href: "/orders", label: "سفارش‌های من" },
  { href: "/contact", label: "تماس با ما" },\n  { href: "/guides", label: "راهنما و مقالات" },
];

export default function Navbar({ categories = [], announcement }: { categories?: MegaCategory[]; announcement?: { enabled: boolean; text: string } }) {
  const { totalCount, clearCart, showToast } = useCart();
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { ids: favIds } = useFavorites();

  return (
    <>
      {announcement?.enabled !== false && <div className="tb hidden md:block">
        <div className="wrap">
          <span className="tb-live"><span className="dk-pulse" />{announcement?.text ?? "ارسال به سراسر کشور · تحویل حضوری در اصفهان · ضمانت اصالت کالا"}</span>
          <a href={STORE_PHONE_TEL} dir="ltr"><PhoneIcon className="h-3.5 w-3.5 text-[var(--brand)]" />{STORE_PHONE_DISPLAY}</a>
        </div>
      </div>}

      <header className="hd">
        <div className="wrap hd-main">
          <Link href="/" className="hd-brand" aria-label="نقشیران؛ صفحه اصلی">
            <Logo size={44} />
            <span><b>نقشیران</b><small>تجهیزات مهندسی نقشه‌برداری</small></span>
          </Link>

          <SearchBox />

          <div className="hd-actions">
            {user?.isAdmin && <Link href="/admin" className="rounded-xl bg-[var(--brand-soft)] px-3 py-2 text-xs font-black text-[var(--brand-ink)]">مدیریت</Link>}
            {user && <MessageLink />}
            {favIds.length > 0 && (
              <Link href="/#favorites" aria-label={`علاقه‌مندی‌ها (${favIds.length.toLocaleString("fa-IR")})`} className="hd-ic">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" style={{ color: "#e11d48" }}><path d="M12 21C12 21 3 15.5 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.500-9 12-9 12z" /></svg>
                <span className="hd-badge">{favIds.length.toLocaleString("fa-IR")}</span>
              </Link>
            )}
            <ThemeToggle />
            <Link href="/cart" aria-label="سبد خرید" className="hd-ic">
              <CartIcon className="h-6 w-6" />
              {totalCount > 0 && <span key={totalCount} className="hd-badge badge-bump">{totalCount.toLocaleString("fa-IR")}</span>}
            </Link>
            <Link href={user ? "/account" : "/login"} aria-label="حساب کاربری" className="hd-ic hd-acc-m"><UserIcon className="h-6 w-6" /></Link>

            {!loading && !user && (
              <div className="nq-auth hd-login">
                <Link href="/login"><UserIcon className="h-4 w-4" />ورود</Link>
                <Link href="/register" className="nq-auth-go">
                  ثبت‌نام رایگان
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
                </Link>
              </div>
            )}
            {!loading && user && (
              <div className="nq-auth hd-login">
                <Link href="/account"><span className="nq-auth-av">{(user.fullName || user.username).slice(0, 1)}</span>{user.fullName || user.username}</Link>
                <button
                  type="button"
                  onClick={async () => {
                    try { await logout(); clearCart(); router.push("/"); router.refresh(); } catch { showToast("خروج انجام نشد؛ دوباره تلاش کنید"); }
                  }}
                  style={{ color: "#fda4af" }}
                >خروج</button>
              </div>
            )}
          </div>
        </div>
        <nav className="hd-nav" aria-label="پیمایش اصلی">
          <div className="wrap">
            {categories.length > 0 && <MegaMenu categories={categories} />}
            {links.map((l) => <Link key={l.href} href={l.href} className={`nq-link ${pathname === l.href ? "is-on" : ""}`}>{l.label}</Link>)}
          </div>
        </nav>
      </header>
    </>
  );
}
