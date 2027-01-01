import type { MetadataRoute } from "next";
import { getRawDb } from "@/db";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { getSiteUrl } from "@/lib/site-url";
import { photoVariant } from "@/lib/image-url";
import { GUIDE_ARTICLES } from "@/data/guides";

export const dynamic = "force-dynamic";

/** Served at /sitemap.xml; categories and products follow active D1 inventory. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSiteUrl();
  let rows: { code: number; category: string; at: number; imageUrl: string }[] = [];
  try {
    const db = await getRawDb();
    const res = await db.prepare(
      "SELECT code, category, updated_at AS at, image_url AS imageUrl FROM products WHERE is_active = 1 ORDER BY code",
    ).all<{ code: number; category: string; at: number; imageUrl: string }>();
    // An intentionally empty database must not advertise fallback URLs that render 404.
    rows = res.results ?? [];
  } catch {
    // Only fall back when D1 is unavailable; product and category pages use the same fallback.
    rows = CATALOG_PRODUCTS.map((p) => ({ code: p.code, category: p.category, at: 0, imageUrl: p.imageUrl }));
  }

  const image = (imageUrl: string) => {
    if (!imageUrl) return undefined;
    const optimized = photoVariant(imageUrl, "medium");
    if (/^https:\/\//i.test(optimized)) return [optimized];
    if (optimized.startsWith("/")) return [`${site}${optimized}`];
    return undefined;
  };
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))];
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${site}/`, changeFrequency: "daily", priority: 1 },
    { url: `${site}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site}/shipping-and-warranty`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site}/faq`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site}/guides`, changeFrequency: "weekly", priority: 0.7 },
    ...GUIDE_ARTICLES.map((article) => ({ url: `${site}/guides/${article.slug}`, changeFrequency: "monthly" as const, priority: 0.68 })),
    { url: `${site}/services`, changeFrequency: "monthly", priority: 0.65 },
    { url: `${site}/services/repair`, changeFrequency: "monthly", priority: 0.62 },
    { url: `${site}/services/calibration`, changeFrequency: "monthly", priority: 0.62 },
    { url: `${site}/services/rental`, changeFrequency: "monthly", priority: 0.62 },
  ];
  return [
    ...staticPages,
    ...categories.map((c) => ({ url: `${site}/category/${encodeURIComponent(c)}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...rows.map((p) => ({
      url: `${site}/products/${p.code}`,
      ...(Number(p.at) > 0 ? { lastModified: new Date(Number(p.at)) } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: image(p.imageUrl),
    })),
  ];
}
