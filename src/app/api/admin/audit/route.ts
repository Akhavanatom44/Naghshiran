import { getAdminUser } from "@/lib/admin";
import { getRawDb } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await getAdminUser()))
      return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const db = await getRawDb();
    const { results } = await db
      .prepare("SELECT id, username, action, detail, ip, created_at AS createdAt FROM admin_audit_log ORDER BY id DESC LIMIT 200")
      .all();
    return Response.json({ events: results ?? [] });
  } catch (error) {
    console.error("[admin/audit]", error);
    return Response.json({ error: "دریافت گزارش ممکن نشد" }, { status: 503 });
  }
}
