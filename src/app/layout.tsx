import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";
import "../styles/naghshiran.css";
import { CartProvider } from "@/lib/cart-context";
import { AuthProvider } from "@/lib/auth-context";
import Navbar from "@/components/Navbar";
import MobileNav from "@/components/MobileNav";
import CartToast from "@/components/CartToast";
import CartSummaryBar from "@/components/CartSummaryBar";
import Footer from "@/components/Footer";
import BackToTop from "@/components/BackToTop";
import Analytics from "@/components/Analytics";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { getSiteConfig } from "@/lib/site-config-server";

const NAV_CATEGORIES = Object.entries(
  CATALOG_PRODUCTS.reduce<Record<string, number>>((acc, p) => ({ ...acc, [p.category]: (acc[p.category] ?? 0) + 1 }), {}),
).map(([name, count]) => ({ name, count }));

/* Self-hosted Vazirmatn (variable weight 100–900) — served from our own
   origin so mobile visitors never wait on a third-party font CDN. */
const vazirmatn = localFont({
  src: "../../node_modules/vazirmatn/fonts/webfonts/Vazirmatn[wght].woff2",
  variable: "--font-vazirmatn",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // needed so env(safe-area-inset-*) works on notched phones
  themeColor: "#0b1730",
};

const publicSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export const metadata: Metadata = {
  ...(publicSiteUrl ? { metadataBase: new URL(publicSiteUrl) } : {}),
  title: "نقشیران | فروشگاه تخصصی تجهیزات نقشه‌برداری",
  description:
    "خرید آنلاین تجهیزات نقشه‌برداری در اصفهان؛ پرداخت با فیش واریزی، تأیید سریع ادمین، ارسال با پیک یا تحویل حضوری. اصفهان، خیابان استانداری، نبش خیابان فرشادی — ۰۹۱۳۱۱۴۷۸۹۷",
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/icon.svg", type: "image/svg+xml" }], shortcut: "/favicon.ico", apple: "/images/profile.png" },
  openGraph: {
    title: "نقشیران | فروشگاه تخصصی تجهیزات نقشه‌برداری",
    description:
      "تجهیزات حرفه‌ای نقشه‌برداری؛ خرید امن با فیش واریزی و پشتیبانی سریع. اصفهان، خیابان استانداری، نبش خیابان فرشادی.",
    ...(publicSiteUrl ? { images: [`${publicSiteUrl}/images/nq/og.jpg`] } : {}),
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const siteConfig = await getSiteConfig();
  return (
    <html
      lang="fa"
      dir="rtl"
      className={vazirmatn.variable}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}' }} />
      </head>
      <body className="relative min-h-dvh bg-[var(--bg)] font-[family-name:var(--font-vazirmatn)] text-[var(--ink)] antialiased">
        <AuthProvider>
          <CartProvider>
            <Navbar categories={NAV_CATEGORIES} announcement={siteConfig.announcement} />
            <div className="min-h-[70vh]">{children}</div>
            <Footer />
            <MobileNav />
            <CartSummaryBar />
            <BackToTop />
            <Analytics />
            <CartToast />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
