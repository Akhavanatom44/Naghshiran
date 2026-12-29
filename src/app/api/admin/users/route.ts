import { getManagerUser } from "@/lib/admin";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { logAdminEvent } from "@/lib/audit";
import { hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** GET → customer and staff accounts. Manager-only because phone numbers are personal data. */
export async function GET() {
  try {
    if (!(await getManagerUser())) return Response.json({ error: "فقط مدیر سایت مجاز است" }, { status: 403 });
    const db = await getDb();
    const rows = await db.select({
      id: users.id, username: users.username, fullName: users.fullName,
      phone: users.phone, isAdmin: users.isAdmin, createdAt: users.createdAt,
    }).from(users).orderBy(sql`${users.createdAt} DESC`).limit(500);
    return Response.json({ users: rows }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[admin/users]", error);
    return Response.json({ error: "بارگذاری کاربران ممکن نشد" }, { status: 503 });
  }
}

/** POST { id, isAdmin } → grants or removes admin access (never for yourself). */
export async function POST(request: Request) {
  try {
    const admin = await getManagerUser();
    if (!admin) return Response.json({ error: "فقط مدیر سایت مجاز است" }, { status: 403 });
    const body = (await request.json().catch(() => null)) as { id?: unknown; isAdmin?: unknown } | null;
    const id = Number(body?.id);
    if (!Number.isSafeInteger(id) || id <= 0 || typeof body?.isAdmin !== "boolean")
      return Response.json({ error: "درخواست نامعتبر است" }, { status: 400 });
    if (id === admin.id) return Response.json({ error: "دسترسی حساب مدیر اصلی قابل تغییر نیست" }, { status: 400 });
    const db = await getDb();
    const [target] = await db.select({ username: users.username }).from(users).where(eq(users.id, id));
    if (!target) return Response.json({ error: "کاربر پیدا نشد" }, { status: 404 });
    await db.update(users).set({ isAdmin: body.isAdmin, sessionVersion: sql`${users.sessionVersion} + 1` }).where(eq(users.id, id));
    await logAdminEvent(admin, body.isAdmin ? "user.make_admin" : "user.remove_admin", target.username, request);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("[admin/users]", error);
    return Response.json({ error: "تغییر دسترسی ممکن نشد" }, { status: 503 });
  }
}

/** PUT → create a new administrator account. Site-manager session or manager API key only. */
export async function PUT(request: Request) {
  try {
    const manager = await getManagerUser();
    if (!manager) return Response.json({ error: "فقط مدیر سایت می‌تواند ادمین جدید بسازد" }, { status: 403 });
    const body = await request.json().catch(() => null) as {
      username?: unknown; fullName?: unknown; phone?: unknown; password?: unknown;
    } | null;
    const username = typeof body?.username === "string" ? body.username.trim().toLowerCase() : "";
    const fullName = typeof body?.fullName === "string" ? body.fullName.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : null;
    const password = typeof body?.password === "string" ? body.password : "";
    const passwordBytes = new TextEncoder().encode(password).length;
    if (!/^[a-zA-Z0-9_]{3,32}$/.test(username) || fullName.length < 2 || fullName.length > 128 ||
      password.length < 12 || passwordBytes > 72 || (phone !== null && phone.length > 32)) {
      return Response.json({ error: "نام کاربری، نام نمایشی، تلفن یا رمز عبور معتبر نیست؛ رمز باید ۱۲ تا ۷۲ بایت باشد" }, { status: 400 });
    }
    const db = await getDb();
    const passwordHash = await hashPassword(password);
    const [created] = await db.insert(users).values({
      username, fullName, phone, passwordHash, isAdmin: true, sessionVersion: 1,
    }).returning({ id: users.id, username: users.username, fullName: users.fullName, phone: users.phone });
    await logAdminEvent(manager, "admin.created", created.username, request);
    return Response.json({ ok: true, admin: created }, { status: 201 });
  } catch (error) {
    if (String(error).includes("UNIQUE")) return Response.json({ error: "این نام کاربری قبلاً ثبت شده است" }, { status: 409 });
    console.error("[admin/users:create]", error);
    return Response.json({ error: "ساخت ادمین ممکن نشد" }, { status: 503 });
  }
}
