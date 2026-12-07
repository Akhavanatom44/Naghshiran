import { getAdminUser } from "@/lib/admin";
import { logAdminEvent } from "@/lib/audit";
import { mergeConfig } from "@/lib/site-config";
import { getSiteConfig, saveSiteConfig } from "@/lib/site-config-server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await getAdminUser())) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
  return Response.json({ config: await getSiteConfig() });
}

/** POST { config } → validated and saved; invalid pieces fall back to defaults. */
export async function POST(request: Request) {
  try {
    const admin = await getAdminUser();
    if (!admin) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const body = (await request.json().catch(() => null)) as { config?: unknown; reset?: boolean } | null;
    if (!body) return Response.json({ error: "درخواست نامعتبر است" }, { status: 400 });
    const config = mergeConfig(body.reset ? {} : body.config);
    await saveSiteConfig(config);
    await logAdminEvent(admin, body.reset ? "site.reset" : "site.update", "تنظیمات ظاهر سایت", request);
    return Response.json({ ok: true, config });
  } catch (error) {
    console.error("[admin/site-config]", error);
    return Response.json({ error: "ذخیره تنظیمات ممکن نشد" }, { status: 503 });
  }
}
