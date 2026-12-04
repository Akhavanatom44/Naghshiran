import { getAdminUser } from "@/lib/admin";
import { RestoreError, restoreBackup, validateBackup } from "@/lib/backup";
import { logAdminEvent } from "@/lib/audit";
import { reserveLoginAttempt } from "@/lib/login-limit";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** POST { backup, password, confirm } → replaces the whole database (manager only). */
export async function POST(request: Request) {
  try {
    const manager = await getAdminUser();
    if (!manager) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const body = (await request.json().catch(() => null)) as
      | { backup?: unknown; password?: unknown; confirm?: unknown }
      | null;
    if (!body) return Response.json({ error: "درخواست نامعتبر است" }, { status: 400 });
    if (body.confirm !== "بازگردانی")
      return Response.json({ error: "برای تأیید، کلمه‌ی «بازگردانی» را بنویسید" }, { status: 400 });
    if (typeof body.password !== "string" || !body.password)
      return Response.json({ error: "رمز حساب شما را وارد کنید" }, { status: 400 });

    // Same brute-force limiter as sign-in, keyed per account.
    if (!(await reserveLoginAttempt("restore:" + manager.username.toLowerCase(), request)))
      return Response.json({ error: "تلاش‌های زیاد؛ ۱۵ دقیقه بعد دوباره امتحان کنید" }, { status: 429 });
    const db = await getDb();
    const [account] = await db.select().from(users).where(eq(users.id, manager.id));
    if (!account || !(await verifyPassword(body.password, account.passwordHash)))
      return Response.json({ error: "رمز حساب شما اشتباه است" }, { status: 400 });

    const file = await validateBackup(body.backup);
    const result = await restoreBackup(file);
    await logAdminEvent(manager, "backup.restore", `${result.rows} ردیف از ${result.tables} جدول؛ فایل ${file.createdAt}`, request);
    return Response.json({ ok: true, ...result });
  } catch (error) {
    if (error instanceof RestoreError)
      return Response.json({ error: error.message }, { status: 400 });
    console.error("[admin/restore]", error);
    return Response.json(
      { error: "بازگردانی انجام نشد و اطلاعات فعلی دست‌نخورده ماند" },
      { status: 503 },
    );
  }
}
