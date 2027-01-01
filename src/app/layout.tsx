import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { asc, eq } from "drizzle-orm";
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
import { getSiteConfig } from "@/lib/site-config-server";
import { categoryRank } from "@/lib/category-order";
import { getSiteUrl } from "@/lib/site-url";

type NavProduct = { name: string; code: number; imageUrl: string; stock: number };
function groupNavigationCategories(rows: { category: string; code: number; imageUrl: string; stock: number }[]) {
  const grouped = new Map<string, { name: string; count: number; code: number; imageUrl: string; stock: number }>();
  for (const product of rows) {
    if (!product.category) continue;
    const current = grouped.get(product.category);
    if (!current) {
      grouped.set(product.category, { name: product.category, count: 1, code: product.code, imageUrl: product.imageUrl, stock: product.stock });
    } else {
      current.count += 1;
      if (current.stock <= 0 && product.stock > 0) {
        current.code = product.code;
        current.imageUrl = product.imageUrl;
        current.stock = product.stock;
      }
    }
  }
  return [...grouped.values()].sort((a, b) => categoryRank(a.name) - categoryRank(b.name));
}

async function getNavigationCategories() {
  try {
    const db = await getDb();
    const rows = await db.select({
      category: products.category,
      code: products.code,
      imageUrl: products.imageUrl,
      stock: products.stock,
    }).from(products).where(eq(products.isActive, true)).orderBy(asc(products.code));
    // An intentionally empty inventory should not expose dead category links.
    return groupNavigationCategories(rows);
  } catch {
    // The local catalog is used only while D1 is unavailable.
    return groupNavigationCategories(CATALOG_PRODUCTS);
  }
}

/* Self-hosted Vazirmatn (variable weight 100–900) — served from our own
   origin so mobile visitors never wait on a third-party font CDN. */
const vazirmatn = localFont({
  src: "./fonts/Vazirmatn-Variable.woff2",
  variable: "--font-vazirmatn",
  display: "swap",
});

const lalezar = localFont({
  src: "./fonts/Lalezar-arabic.woff2",
  variable: "--font-lalezar",
  weight: "400",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1730",
};

const DESCRIPTION =
  "خرید تجهیزات نقشه‌برداری در اصفهان؛ توتال استیشن، تئودولیت، ترازیاب، GPS و GNSS و متر لیزری با مشاوره تخصصی و ارسال سراسری از نقشیران.";

export async function generateMetadata(): Promise<Metadata> {
  const [site, config] = await Promise.all([getSiteUrl(), getSiteConfig()]);
  const rawDescription = config.seo.description || DESCRIPTION;
  const description = rawDescription.length <= 155 ? rawDescription : rawDescription.slice(0, 152).replace(/\s+\S*$/, "").trim() + "…";
  return {
    metadataBase: new URL(site),
    // Canonical URLs belong to each route. A root-level canonical would
    // incorrectly point every route without custom metadata back to "/".
    title: { default: "نقشیران | فروشگاه تخصصی تجهیزات نقشه‌برداری در اصفهان", template: "%s" },
    description,
    applicationName: "نقشیران",
    keywords: ["تجهیزات نقشه‌برداری", "توتال استیشن", "تئودولیت", "ترازیاب", "جی‌پی‌اس نقشه‌برداری", "خط‌تراز لیزری", "متر لیزری", "فروشگاه نقشه‌برداری اصفهان", "نقشیران"],
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    ...(config.seo.googleVerification ? { verification: { google: config.seo.googleVerification } } : {}),
    icons: {
      icon: [
        { url: "/favicon.ico", type: "image/x-icon", sizes: "16x16 24x24 32x32 48x48 64x64 128x128 256x256" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      shortcut: "/favicon.ico",
      apple: [{ url: "/icon-192.png", type: "image/png", sizes: "192x192" }],
    },
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      url: site,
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
  const [siteConfig, navCategories] = await Promise.all([getSiteConfig(), getNavigationCategories()]);
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${lalezar.variable}`}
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
            <Footer />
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
