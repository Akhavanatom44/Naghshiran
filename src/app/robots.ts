import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/images/", "/api/product-images/"],
        disallow: [
          "/api/",
          "/admin",
          "/account",
          "/cart",
          "/orders",
          "/checkout",
        ],
      },
    ],
    sitemap: `${site}/sitemap.xml`,
  };
}
