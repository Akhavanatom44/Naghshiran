import { getRawDb } from "@/db";

export const dynamic = "force-dynamic";

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|monitor|curl|wget|python|axios|node-fetch/i;
const SEARCH: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|yandex\.[a-z]+|ecosia\.org)$/, "search"],
  [/(^|\.)(instagram\.com|l\.instagram\.com)$/, "instagram"],
  [/(^|\.)(t\.me|telegram\.org|telegram\.me|web\.telegram\.org)$/, "telegram"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"],
  [/(^|\.)(facebook\.com|fb\.com|twitter\.com|x\.com|t\.co|pinterest\.com|linkedin\.com|aparat\.com|eitaa\.com|rubika\.ir|bale\.ai)$/, "social"],
];

function classify(ref: string, utm: string, host: string) {
  const u = utm.toLowerCase();
  if (u) {
    if (u.includes("google")) return "google";
    if (u.includes("insta")) return "instagram";
    if (u.includes("tele")) return "telegram";
    if (u.includes("whats")) return "whatsapp";
  }
  const r = ref.toLowerCase();
  if (!r || r === host.toLowerCase()) return "direct";
  for (const [re, name] of SEARCH) if (re.test(r)) return name;
  return "referral";
}

export async function POST(req: Request) {
  try {
    const ua = req.headers.get("user-agent") ?? "";
    if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return new Response(null, { status: 204 });
    const type = body.type;
    if (type !== "view" && type !== "product_click" && type !== "add_to_cart") return new Response(null, { status: 204 });
    const vid = typeof body.vid === "string" && /^[a-f0-9]{8,40}$/.test(body.vid) ? body.vid : "";
    if (!vid) return new Response(null, { status: 204 });
    const path = typeof body.path === "string" ? body.path.slice(0, 200) : "/";
    if (!/^\/[\w\-/.%~]*$/.test(path) || path.startsWith("/admin") || path.startsWith("/api")) return new Response(null, { status: 204 });
    const ref = typeof body.ref === "string" ? body.ref.slice(0, 120).replace(/[^\w.-]/g, "") : "";
    const utm = typeof body.utm === "string" ? body.utm.slice(0, 40) : "";
    const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0];
    let product: number | null = Number.isSafeInteger(body.product) && (body.product as number) > 0 ? (body.product as number) : null;
    const match = path.match(/^\/products\/(\d{1,9})$/);
    if (type === "view" && match) product = Number(match[1]);
    const device = /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop";
    const db = await getRawDb();
    await db
      .prepare(
        "INSERT INTO analytics_events (type, path, product_code, source, ref_host, visitor, device) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(type === "view" && match ? "product_view" : type, path, product, classify(ref, utm, host), ref, vid, device)
      .run();
    // Housekeeping: keep about 13 months of events.
    if (Math.random() < 0.01)
      await db.prepare("DELETE FROM analytics_events WHERE created_at < ?").bind(Date.now() - 400 * 86_400_000).run();
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 204 });
  }
}
