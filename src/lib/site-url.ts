import { headers } from "next/headers";

/** Public address of the site (from NEXT_PUBLIC_SITE_URL, otherwise from the request's host). */
export async function getSiteUrl(): Promise<string> {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "").trim();
  if (env) return env;
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host");
    if (host) return `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
  } catch {
    /* outside a request */
  }
  return "";
}
