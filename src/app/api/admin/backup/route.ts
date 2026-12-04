import { getAdminUser } from "@/lib/admin";
import { createBackup, lastBackupAt, tableCounts } from "@/lib/backup";
import { logAdminEvent } from "@/lib/audit";

export const dynamic = "force-dynamic";

/** GET → downloads the complete database as one JSON file (manager only). */
export async function GET(request: Request) {
  try {
    const manager = await getAdminUser();
    if (!manager) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const url = new URL(request.url);
    if (url.searchParams.get("info") === "1")
      return Response.json({ lastBackupAt: await lastBackupAt(), counts: await tableCounts() });
    const file = await createBackup();
    await logAdminEvent(manager, "backup.download", `${Object.keys(file.tables).length} جدول`, request);
    const stamp = file.createdAt.slice(0, 19).replace(/[:T]/g, "-");
    return new Response(JSON.stringify(file), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="naghshiran-backup-${stamp}.json"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[admin/backup]", error);
    return Response.json({ error: "تهیه‌ی پشتیبان ممکن نشد" }, { status: 503 });
  }
}
