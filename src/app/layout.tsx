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
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { getSiteConfig } from "@/lib/site-config-server";
import { categoryRank } from "@/lib/category-order";
import { getSiteUrl } from "@/lib/site-url";

type NavCategory = { name: string; count: number; code: number; imageUrl: string };

async function getNavCategories(): Promise<NavCategory[]> {
  try {
    const db = await getDb();
    const rows = await db.select({
      name: products.category,
      code: products.code,
      imageUrl: products.imageUrl,
      stock: products.stock,
    }).from(products)
      .where(eq(products.isActive, true))
      .orderBy(asc(products.code));

    const grouped = new Map<string, NavCategory & { stock: number }>();
    for (const product of rows) {
      const current = grouped.get(product.name);
      if (!current) {
        grouped.set(product.name, {
          name: product.name,
          count: 1,
          code: product.code,
          imageUrl: product.imageUrl,
          stock: product.stock,
        });
      } else {
        current.count += 1;
        if (current.stock <= 0 && product.stock > 0) {
          current.code = product.code;
          current.imageUrl = product.imageUrl;
          current.stock = product.stock;
        }
      }
    }
    return [...grouped.values()]
      .map((category) => ({ name: category.name, count: category.count, code: category.code, imageUrl: category.imageUrl }))
      .sort((a, b) => categoryRank(a.name) - categoryRank(b.name));
  } catch (error) {
    console.warn("[navigation] D1 unavailable; using built-in category catalog", error);
    const grouped = new Map<string, NavCategory & { stock: number }>();
    for (const product of CATALOG_PRODUCTS) {
      const current = grouped.get(product.category);
      if (!current) grouped.set(product.category, {
        name: product.category, count: 1, code: product.code,
        imageUrl: product.imageUrl, stock: product.stock,
      });
      else {
        current.count += 1;
        if (current.stock <= 0 && product.stock > 0) {
          current.code = product.code;
          current.imageUrl = product.imageUrl;
          current.stock = product.stock;
        }
      }
    }
    return [...grouped.values()]
      .map((category) => ({ name: category.name, count: category.count, code: category.code, imageUrl: category.imageUrl }))
      .sort((a, b) => categoryRank(a.name) - categoryRank(b.name));
  }
}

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
    description,
    applicationName: "نقشیران",
    keywords: ["تجهیزات نقشه‌برداری", "توتال استیشن", "تئودولیت", "ترازیاب", "جی‌پی‌اس نقشه‌برداری", "خط‌تراز لیزری", "متر لیزری", "فروشگاه نقشه‌برداری اصفهان", "نقشیران"],
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    ...(config.seo.googleVerification ? { verification: { google: config.seo.googleVerification } } : {}),
    icons: { icon: [{ url: "/favicon.ico", type: "image/x-icon" }], shortcut: "/favicon.ico", apple: "/images/nq/login-totalstation.png" },
    openGraph: {
      type: "website",
      ...(site ? { url: site } : {}),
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
  const [siteConfig, navCategories] = await Promise.all([getSiteConfig(), getNavCategories()]);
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
            <Navbar categories={navCategories} announcement={siteConfig.announcement} />
            <div className="min-h-[70vh]">{children}</div>
            <Footer categories={navCategories} />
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
