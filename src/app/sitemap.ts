import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getRawDb } from "@/db";
import { CATALOG_PRODUCTS } from "@/data/catalog";

export const dynamic = "force-dynamic";

/** Served at /sitemap.xml — always in sync with the products currently visible in the shop. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const site = (process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || (host ? `https://${host}` : "")).trim();
  if (!site) return [];

  let rows: { code: number; at: number }[] = CATALOG_PRODUCTS.map((p) => ({ code: p.code, at: Date.now() }));
  try {
    const db = await getRawDb();
    const res = await db.prepare("SELECT code, updated_at AS at FROM products WHERE is_active = 1 ORDER BY code").all<{ code: number; at: number }>();
    if (res.results?.length) rows = res.results;
  } catch {
    /* database unavailable: fall back to the bundled catalog */
  }

  const image = (code: number) => (code > 0 && code < 200 ? [`${site}/images/products/NQ-${String(code).padStart(3, "0")}_main.jpg`] : undefined);
  return [
    { url: `${site}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    ...rows.map((p) => ({
      url: `${site}/products/${p.code}`,
      lastModified: new Date(Number(p.at) || Date.now()),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: image(p.code),
    })),
  ];
}
