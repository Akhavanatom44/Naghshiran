import { getManagerUser } from "@/lib/admin";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { logAdminEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

/** GET → every account with phone number and admin flag. */
export async function GET() {
  try {
    if (!(await getManagerUser())) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const db = await getDb();
    const rows = await db
      .select({ id: users.id, username: users.username, fullName: users.fullName, phone: users.phone, isAdmin: users.isAdmin, createdAt: users.createdAt })
      .from(users)
      .orderBy(sql`${users.createdAt} DESC`)
      .limit(500);
    return Response.json({ users: rows });
  } catch (error) {
    console.error("[admin/users]", error);
    return Response.json({ error: "بارگذاری کاربران ممکن نشد" }, { status: 503 });
  }
}

/** POST { id, isAdmin } → grants or removes admin access (never for yourself). */
export async function POST(request: Request) {
  try {
    const admin = await getManagerUser();
    if (!admin) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const body = (await request.json().catch(() => null)) as { id?: unknown; isAdmin?: unknown } | null;
    const id = Number(body?.id);
    if (!Number.isSafeInteger(id) || id <= 0 || typeof body?.isAdmin !== "boolean")
      return Response.json({ error: "درخواست نامعتبر است" }, { status: 400 });
    if (id === admin.id) return Response.json({ error: "دسترسی حساب خودتان را نمی‌توانید تغییر دهید" }, { status: 400 });
    const db = await getDb();
    const [target] = await db.select({ username: users.username }).from(users).where(eq(users.id, id));
    if (!target) return Response.json({ error: "کاربر پیدا نشد" }, { status: 404 });
    // Bumping the session version signs the account out everywhere so the change applies at once.
    await db
      .update(users)
      .set({ isAdmin: body.isAdmin, sessionVersion: sql`${users.sessionVersion} + 1` })
      .where(eq(users.id, id));
    await logAdminEvent(admin, body.isAdmin ? "user.make_admin" : "user.remove_admin", target.username, request);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[admin/users]", error);
    return Response.json({ error: "تغییر دسترسی ممکن نشد" }, { status: 503 });
  }
}
