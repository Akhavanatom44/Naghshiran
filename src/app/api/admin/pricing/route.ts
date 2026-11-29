import { getDb, getRawDb } from "@/db";
import { products } from "@/db/schema";
import { getAdminUser } from "@/lib/admin";
import { z } from "zod";

export const dynamic = "force-dynamic";

const bulkSchema = z.object({
  action: z.literal("bulk-price"),
  mode: z.enum(["percent", "amount"]),
  direction: z.enum(["up", "down"]),
  value: z.number().positive().max(10_000_000_000),
  rounding: z.union([z.literal(1), z.literal(1000), z.literal(10000), z.literal(100000)]),
  category: z.string().trim().max(64).optional(),
  dryRun: z.boolean().optional(),
});
const discountSchema = z.object({
  action: z.literal("set-discount"),
  codes: z.array(z.number().int().positive()).min(1).max(500),
  percent: z.number().int().min(0).max(99),
});
const clearSchema = z.object({ action: z.literal("clear-all-discounts") });
const schema = z.discriminatedUnion("action", [bulkSchema, discountSchema, clearSchema]);

export async function POST(req: Request) {
  try {
    if (!(await getAdminUser()))
      return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success)
      return Response.json(
        { error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است" },
        { status: 400 },
      );
    const data = parsed.data;
    const raw = await getRawDb();
    const now = Date.now();

    if (data.action === "set-discount") {
      await raw.batch(
        data.codes.map((code) =>
          raw
            .prepare("UPDATE products SET discount_percent=?, updated_at=? WHERE code=?")
            .bind(data.percent, now, code),
        ),
      );
      return Response.json({ ok: true, affected: data.codes.length });
    }
    if (data.action === "clear-all-discounts") {
      // An explicit 0 also overrides the legacy special-offers.json list.
      await raw.prepare("UPDATE products SET discount_percent=0, updated_at=?").bind(now).run();
      return Response.json({ ok: true });
    }

    const db = await getDb();
    const rows = (await db.select().from(products)).filter(
      (p) => p.price > 0 && (!data.category || p.category === data.category),
    );
    if (data.direction === "down" && data.mode === "percent" && data.value > 90)
      return Response.json({ error: "کاهش بیش از ۹۰٪ مجاز نیست" }, { status: 400 });
    const sign = data.direction === "up" ? 1 : -1;
    const changes = rows.map((p) => {
      const base =
        data.mode === "percent" ? p.price * (1 + (sign * data.value) / 100) : p.price + sign * data.value;
      const next = Math.max(data.rounding, Math.round(base / data.rounding) * data.rounding);
      return { id: p.id, code: p.code, name: p.name, from: p.price, to: next };
    });
    if (data.dryRun)
      return Response.json({ ok: true, count: changes.length, sample: changes.slice(0, 6) });
    for (let i = 0; i < changes.length; i += 50)
      await raw.batch(
        changes
          .slice(i, i + 50)
          .map((c) =>
            raw.prepare("UPDATE products SET price=?, updated_at=? WHERE id=?").bind(c.to, now, c.id),
          ),
      );
    return Response.json({ ok: true, affected: changes.length });
  } catch (error) {
    console.error("[admin/pricing]", error);
    return Response.json({ error: "اعمال تغییر قیمت ممکن نشد" }, { status: 503 });
  }
}
