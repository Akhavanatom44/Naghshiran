import { headers } from "next/headers";

const PRIMARY_SITE_URL = "https://naghshiran.kdns.fr";

/**
 * Canonical public origin. Never derive SEO URLs from an arbitrary Host header:
 * preview/deployment hostnames must not become canonical URLs or sitemap URLs.
 * NEXT_PUBLIC_SITE_URL can override the production origin when intentionally
 * moving the domain.
 */
export async function getSiteUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (configured) return configured;

  // Keep the request access for compatibility with callers rendered outside
  // production, but only accept the known production hostname as a fallback.
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
    if (host === "naghshiran.kdns.fr") return PRIMARY_SITE_URL;
  } catch {
    /* outside a request */
  }
  return PRIMARY_SITE_URL;
}
