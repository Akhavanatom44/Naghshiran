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
import ComparePill from "@/components/ComparePill";
import ContactFab from "@/components/ContactFab";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { getSiteConfig } from "@/lib/site-config-server";
import { categoryRank } from "@/lib/category-order";
import { getSiteUrl } from "@/lib/site-url";

const NAV_CATEGORIES = Object.values(
  CATALOG_PRODUCTS.reduce<Record<string, { name: string; count: number; code: number; imageUrl: string; stock: number }>>((acc, p) => {
    const cur = acc[p.category];
    if (!cur) acc[p.category] = { name: p.category, count: 1, code: p.code, imageUrl: p.imageUrl, stock: p.stock };
    else {
      cur.count += 1;
      // Prefer an in-stock product as the category picture.
      if (cur.stock <= 0 && p.stock > 0) Object.assign(cur, { code: p.code, imageUrl: p.imageUrl, stock: p.stock });
    }
    return acc;
  }, {}),
)
  .map(({ name, count, code, imageUrl }) => ({ name, count, code, imageUrl }))
  .sort((a, b) => categoryRank(a.name) - categoryRank(b.name));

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


const DESCRIPTION =
  "فروشگاه تخصصی تجهیزات نقشه‌برداری در اصفهان: توتال استیشن، تئودولیت، ترازیاب، جی‌پی‌اس، خط‌تراز لیزری و متر لیزری با ضمانت اصالت کالا. خرید آنلاین، ارسال به سراسر کشور و تحویل حضوری.";

export async function generateMetadata(): Promise<Metadata> {
  const [site, config] = await Promise.all([getSiteUrl(), getSiteConfig()]);
  const description = config.seo.description || DESCRIPTION;
  return {
    ...(site ? { metadataBase: new URL(site) } : {}),
    title: { default: "نقشیران | فروشگاه تخصصی تجهیزات نقشه‌برداری در اصفهان", template: "%s" },
    alternates: { canonical: "/" },
    description,
    applicationName: "نقشیران",
    keywords: ["تجهیزات نقشه‌برداری", "توتال استیشن", "تئودولیت", "ترازیاب", "جی‌پی‌اس نقشه‌برداری", "خط‌تراز لیزری", "متر لیزری", "فروشگاه نقشه‌برداری اصفهان", "نقشیران"],
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    ...(config.seo.googleVerification ? { verification: { google: config.seo.googleVerification } } : {}),
    icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/icon.svg", type: "image/svg+xml" }], shortcut: "/favicon.ico", apple: "/images/profile.png" },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: "نقشیران",
      title: "نقشیران | فروشگاه تخصصی تجهیزات نقشه‌برداری",
      description,
      images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "نقشیران؛ تجهیزات تخصصی نقشه‌برداری" }],
    },
    twitter: { card: "summary_large_image", title: "نقشیران | تجهیزات نقشه‌برداری", description, images: ["/images/nq/og.jpg"] },
  };
}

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
            <Footer categories={NAV_CATEGORIES} />
            <MobileNav />
            <CartSummaryBar />
            <BackToTop />
            <Analytics />
            <ComparePill />
            <ContactFab whatsapp={siteConfig.contact.whatsapp} telegram={siteConfig.contact.telegram} />
            <CartToast />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
