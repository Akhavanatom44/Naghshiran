import { getAdminUser } from "@/lib/admin";
import { getRawDb } from "@/db";

export const dynamic = "force-dynamic";

const HOUR = 3_600_000;
const WINDOWS: Record<string, number> = { hour: HOUR, day: 24 * HOUR, week: 7 * 24 * HOUR, month: 30 * 24 * HOUR };
const BUCKETS = 24;
const PAGES = "('view','product_view')";

export async function GET(request: Request) {
  try {
    if (!(await getAdminUser()))
      return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const range = new URL(request.url).searchParams.get("range") ?? "day";
    const db = await getRawDb();
    const now = Date.now();
    const first = await db
      .prepare("SELECT MIN(created_at) AS first, COUNT(*) AS total FROM analytics_events")
      .first<{ first: number | null; total: number }>();
    const since = range === "all" ? (first?.first ?? now - 30 * 24 * HOUR) : now - (WINDOWS[range] ?? WINDOWS.day);
    const size = Math.max(1, Math.ceil((now - since) / BUCKETS));

    const all = async <T,>(sql: string, ...args: unknown[]) =>
      ((await db.prepare(sql).bind(...args).all<T>()).results ?? []) as T[];

    const [totals] = await all<{ views: number; visitors: number; productViews: number; clicks: number; adds: number }>(
      `SELECT SUM(type IN ${PAGES}) AS views, COUNT(DISTINCT visitor) AS visitors,
              SUM(type = 'product_view') AS productViews, SUM(type = 'product_click') AS clicks, SUM(type = 'add_to_cart') AS adds
       FROM analytics_events WHERE created_at >= ?`,
      since,
    );
    const sources = await all<{ source: string; visitors: number; views: number }>(
      `SELECT source, COUNT(DISTINCT visitor) AS visitors, COUNT(*) AS views FROM analytics_events
       WHERE type IN ${PAGES} AND created_at >= ? GROUP BY source ORDER BY visitors DESC`,
      since,
    );
    const pages = await all<{ path: string; views: number; visitors: number }>(
      `SELECT path, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM analytics_events
       WHERE type IN ${PAGES} AND created_at >= ? GROUP BY path ORDER BY views DESC LIMIT 10`,
      since,
    );
    const googlePages = await all<{ path: string; views: number; visitors: number }>(
      `SELECT path, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM analytics_events
       WHERE type IN ${PAGES} AND source = 'google' AND created_at >= ? GROUP BY path ORDER BY views DESC LIMIT 10`,
      since,
    );
    const productRows = await all<{ code: number; views: number; clicks: number; adds: number; visitors: number }>(
      `SELECT product_code AS code, SUM(type = 'product_view') AS views, SUM(type = 'product_click') AS clicks,
              SUM(type = 'add_to_cart') AS adds, COUNT(DISTINCT visitor) AS visitors
       FROM analytics_events WHERE product_code IS NOT NULL AND created_at >= ?
       GROUP BY product_code ORDER BY (SUM(type = 'product_view') + SUM(type = 'product_click') + 3 * SUM(type = 'add_to_cart')) DESC LIMIT 15`,
      since,
    );
    const names = new Map<number, string>();
    if (productRows.length) {
      const list = await all<{ code: number; name: string }>(
        `SELECT code, name FROM products WHERE code IN (${productRows.map(() => "?").join(",")})`,
        ...productRows.map((r) => r.code),
      );
      for (const row of list) names.set(row.code, row.name);
    }
    const devices = await all<{ device: string; visitors: number }>(
      `SELECT device, COUNT(DISTINCT visitor) AS visitors FROM analytics_events
       WHERE type IN ${PAGES} AND created_at >= ? GROUP BY device`,
      since,
    );
    const series = await all<{ b: number; views: number; visitors: number }>(
      `SELECT CAST((created_at - ?) / ? AS INTEGER) AS b, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors
       FROM analytics_events WHERE type IN ${PAGES} AND created_at >= ? GROUP BY b`,
      since, size, since,
    );
    const buckets = Array.from({ length: BUCKETS }, (_, i) => {
      const hit = series.find((s) => Math.min(BUCKETS - 1, s.b) === i);
      return { start: since + i * size, views: hit?.views ?? 0, visitors: hit?.visitors ?? 0 };
    });
    const [orders] = await all<{ placed: number; approved: number }>(
      "SELECT COUNT(*) AS placed, SUM(status = 'approved') AS approved FROM orders WHERE created_at >= ?",
      since,
    );

    return Response.json({
      range,
      since,
      trackingSince: first?.first ?? null,
      totals: {
        views: totals?.views ?? 0,
        visitors: totals?.visitors ?? 0,
        productViews: totals?.productViews ?? 0,
        clicks: totals?.clicks ?? 0,
        adds: totals?.adds ?? 0,
        orders: orders?.placed ?? 0,
        approvedOrders: orders?.approved ?? 0,
      },
      sources,
      pages,
      googlePages,
      products: productRows.map((r) => ({ ...r, name: names.get(r.code) ?? `کد ${r.code}` })),
      devices,
      buckets,
    });
  } catch (error) {
    console.error("[admin/analytics]", error);
    return Response.json({ error: "دریافت آمار ممکن نشد" }, { status: 503 });
  }
}
