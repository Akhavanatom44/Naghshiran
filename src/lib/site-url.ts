const CANONICAL_SITE_URL = "https://naghshiran.kdns.fr";

/**
 * Canonical public origin. Never derive canonical URLs from Host or
 * X-Forwarded-Host: those headers can vary across preview domains and
 * user-controlled hosts, creating duplicate or poisoned canonical URLs.
 */
export async function getSiteUrl(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      if (url.protocol === "https:") return url.origin;
    } catch {
      // Ignore malformed deployment configuration and use the known primary origin.
    }
  }
  return CANONICAL_SITE_URL;
}
