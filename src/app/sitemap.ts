import type { MetadataRoute } from "next";
import { getRawDb } from "@/db";
import { CATALOG_PRODUCTS } from "@/data/catalog";

export const dynamic = "force-dynamic";
const SITE = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!SITE) return [];
  let codes: { code: number; at: number }[] = CATALOG_PRODUCTS.map((p) => ({ code: p.code, at: Date.now() }));
  try {
    const db = await getRawDb();
    const rows = await db.prepare("SELECT code, updated_at AS at FROM products WHERE is_active = 1 ORDER BY code").all<{ code: number; at: number }>();
    if (rows.results?.length) codes = rows.results;
  } catch {
    /* database unavailable: fall back to the bundled catalog */
  }
  return [
    { url: `${SITE}/`, changeFrequency: "daily", priority: 1 },
    ...codes.map((p) => ({ url: `${SITE}/products/${p.code}`, lastModified: new Date(Number(p.at) || Date.now()), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
