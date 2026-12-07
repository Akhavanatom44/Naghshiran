import { getDb, getRawDb } from "@/db";
import { products } from "@/db/schema";
import { getAdminUser } from "@/lib/admin";
import { z } from "zod";
import { logAdminEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

const bulkSchema = z.object({
  action: z.literal("bulk-price"),
  mode: z.enum(["percent", "amount"]),
  direction: z.enum(["up", "down"]),
  value: z.number().positive().max(10_000_000_000),
  rounding: z.union([z.literal(1), z.literal(1000), z.literal(10000), z.literal(100000)]),
  category: z.string().trim().max(64).optional(),
  /** When present, only these product codes are changed (hand-picked or filtered selection). */
  codes: z.array(z.number().int().positive()).min(1).max(1000).optional(),
  dryRun: z.boolean().optional(),
});
const setPriceSchema = z.object({
  action: z.literal("set-price"),
  codes: z.array(z.number().int().positive()).min(1).max(1000),
  price: z.number().int().min(0).max(100_000_000_000),
});
const stockSchema = z.object({
  action: z.literal("set-stock"),
  codes: z.array(z.number().int().positive()).min(1).max(1000),
  mode: z.enum(["set", "add"]),
  value: z.number().int().min(-100000).max(100000),
});
const activeSchema = z.object({
  action: z.literal("set-active"),
  codes: z.array(z.number().int().positive()).min(1).max(1000),
  active: z.boolean(),
});
const categorySchema = z.object({
  action: z.literal("set-category"),
  codes: z.array(z.number().int().positive()).min(1).max(1000),
  category: z.string().trim().min(1).max(64),
});
const discountSchema = z.object({
  action: z.literal("set-discount"),
  codes: z.array(z.number().int().positive()).min(1).max(500),
  percent: z.number().int().min(0).max(99),
});
const clearSchema = z.object({ action: z.literal("clear-all-discounts") });
const schema = z.discriminatedUnion("action", [bulkSchema, discountSchema, clearSchema, setPriceSchema, stockSchema, activeSchema, categorySchema]);

export async function POST(req: Request) {
  try {
    const admin = await getAdminUser();
    if (!admin) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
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
      await logAdminEvent(admin, "products.discount", `${data.codes.length} کالا → ${data.percent}٪`, req);
      return Response.json({ ok: true, affected: data.codes.length });
    }
    if (data.action === "set-price") {
      await raw.batch(
        data.codes.map((code) =>
          raw.prepare("UPDATE products SET price=?, updated_at=? WHERE code=?").bind(data.price, now, code),
        ),
      );
      await logAdminEvent(admin, "products.set_price", `${data.codes.length} کالا → ${data.price}`, req);
      return Response.json({ ok: true, affected: data.codes.length });
    }
    if (data.action === "set-stock") {
      await raw.batch(
        data.codes.map((code) =>
          raw
            .prepare(
              data.mode === "set"
                ? "UPDATE products SET stock=MAX(0, ?), updated_at=? WHERE code=?"
                : "UPDATE products SET stock=MAX(0, stock + ?), updated_at=? WHERE code=?",
            )
            .bind(data.value, now, code),
        ),
      );
      await logAdminEvent(admin, "products.stock", `${data.codes.length} کالا ${data.mode === "set" ? "=" : "+"} ${data.value}`, req);
      return Response.json({ ok: true, affected: data.codes.length });
    }
    if (data.action === "set-category") {
      await raw.batch(
        data.codes.map((code) =>
          raw.prepare("UPDATE products SET category=?, updated_at=? WHERE code=?").bind(data.category, now, code),
        ),
      );
      await logAdminEvent(admin, "products.category", `${data.codes.length} کالا → ${data.category}`, req);
      return Response.json({ ok: true, affected: data.codes.length });
    }
    if (data.action === "set-active") {
      await raw.batch(
        data.codes.map((code) =>
          raw.prepare("UPDATE products SET is_active=?, updated_at=? WHERE code=?").bind(data.active ? 1 : 0, now, code),
        ),
      );
      await logAdminEvent(admin, data.active ? "products.show" : "products.hide", `${data.codes.length} کالا`, req);
      return Response.json({ ok: true, affected: data.codes.length });
    }
    if (data.action === "clear-all-discounts") {
      // An explicit 0 also overrides the legacy special-offers.json list.
      await raw.prepare("UPDATE products SET discount_percent=0, updated_at=?").bind(now).run();
      await logAdminEvent(admin, "products.clear_discounts", "همه تخفیف‌ها", req);
      return Response.json({ ok: true });
    }

    const db = await getDb();
    const rows = (await db.select().from(products)).filter(
      (p) =>
        p.price > 0 &&
        (!data.category || p.category === data.category) &&
        (!data.codes || data.codes.includes(p.code)),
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
    await logAdminEvent(
      admin,
      "products.bulk_price",
      `${changes.length} کالا ${data.direction === "up" ? "+" : "-"}${data.value}${data.mode === "percent" ? "٪" : " تومان"}`,
      req,
    );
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
