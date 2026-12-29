import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { getManagerUser, hashAdminApiToken } from "@/lib/admin";
import { getDb } from "@/db";
import { adminApiKeys } from "@/db/schema";
import { logAdminEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  label: z.string().trim().min(2).max(80),
  expiresInDays: z.union([z.literal(30), z.literal(90), z.literal(180), z.literal(365), z.null()]).default(90),
});

function noStore(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
}

function makeToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const raw = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return `nq_live_${raw}`;
}

/** API keys can only be listed/created/revoked from a signed-in browser session, never from another API key. */
export async function GET() {
  try {
    const admin = await getManagerUser({ allowApiToken: false });
    if (!admin) return noStore({ error: "برای مدیریت کلیدها با نشست مدیر وارد شوید" }, 403);
    const db = await getDb();
    const keys = await db.select({
      id: adminApiKeys.id,
      label: adminApiKeys.label,
      tokenPrefix: adminApiKeys.tokenPrefix,
      createdAt: adminApiKeys.createdAt,
      lastUsedAt: adminApiKeys.lastUsedAt,
      expiresAt: adminApiKeys.expiresAt,
      revokedAt: adminApiKeys.revokedAt,
    }).from(adminApiKeys).where(eq(adminApiKeys.createdBy, admin.id)).orderBy(desc(adminApiKeys.id));
    return noStore({ keys });
  } catch (error) {
    console.error("[admin/api-keys:get]", error);
    return noStore({ error: "دریافت کلیدهای API انجام نشد" }, 503);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getManagerUser({ allowApiToken: false });
    if (!admin) return noStore({ error: "برای ساخت کلید جدید با نشست مدیر وارد شوید" }, 403);
    const parsed = createSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return noStore({ error: "عنوان یا مدت اعتبار کلید نامعتبر است" }, 400);

    const token = makeToken();
    const expiresAt = parsed.data.expiresInDays
      ? new Date(Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000)
      : null;
    const db = await getDb();
    const [created] = await db.insert(adminApiKeys).values({
      createdBy: admin.id,
      label: parsed.data.label,
      tokenHash: await hashAdminApiToken(token),
      tokenPrefix: token.slice(0, 16),
      expiresAt,
    }).returning({ id: adminApiKeys.id, label: adminApiKeys.label, expiresAt: adminApiKeys.expiresAt });
    if (!created) throw new Error("API key insert returned no row");
    await logAdminEvent(admin, "api_key.created", created.label, request);
    return noStore({ ok: true, key: created, token }, 201);
  } catch (error) {
    console.error("[admin/api-keys:create]", error);
    return noStore({ error: "ساخت کلید API انجام نشد" }, 503);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await getManagerUser({ allowApiToken: false });
    if (!admin) return noStore({ error: "برای لغو کلید با نشست مدیر وارد شوید" }, 403);
    const body = z.object({ id: z.number().int().positive() }).safeParse(await request.json().catch(() => null));
    if (!body.success) return noStore({ error: "شناسه کلید نامعتبر است" }, 400);
    const db = await getDb();
    const [revoked] = await db.update(adminApiKeys).set({ revokedAt: new Date() })
      .where(and(eq(adminApiKeys.id, body.data.id), eq(adminApiKeys.createdBy, admin.id), isNull(adminApiKeys.revokedAt)))
      .returning({ id: adminApiKeys.id, label: adminApiKeys.label });
    if (!revoked) return noStore({ error: "کلید پیدا نشد یا قبلاً لغو شده است" }, 404);
    await logAdminEvent(admin, "api_key.revoked", revoked.label, request);
    return noStore({ ok: true });
  } catch (error) {
    console.error("[admin/api-keys:revoke]", error);
    return noStore({ error: "لغو کلید API انجام نشد" }, 503);
  }
}
