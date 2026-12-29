import { getAdminUser } from "@/lib/admin";
import { getRawDb } from "@/db";

const WEBP_DATA_URL = /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/;

function isWebp(data: unknown, maxLength: number): data is string {
  if (typeof data !== "string" || data.length > maxLength || !WEBP_DATA_URL.test(data)) return false;
  const bytes = atob(data.split(",")[1]).slice(0, 12);
  return bytes.startsWith("RIFF") && bytes.endsWith("WEBP");
}

function isLegacyImage(data: unknown): data is string {
  if (typeof data !== "string" || data.length > 400_000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(data)) return false;
  const header = atob(data.split(",")[1]).slice(0, 12);
  return header.startsWith("\xff\xd8\xff") || header.startsWith("\x89PNG\r\n\x1a\n") || (header.startsWith("RIFF") && header.endsWith("WEBP"));
}

export async function POST(req: Request) {
  try {
    if (!(await getAdminUser())) return Response.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
    const body = await req.json().catch(() => null);
    let storedData: string;

    if (isWebp(body?.large, 360_000) && isWebp(body?.small, 90_000)) {
      storedData = JSON.stringify({ version: 2, large: body.large, small: body.small });
      if (storedData.length > 500_000) return Response.json({ error: "حجم تصویر بیش از حد مجاز است" }, { status: 400 });
    } else if (isLegacyImage(body?.image)) {
      // Keep old admin clients and existing workflows compatible during rollout.
      storedData = body.image;
    } else {
      return Response.json({ error: "تصویر باید WebP معتبر و در اندازه مجاز باشد" }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const db = await getRawDb();
    await db.prepare("INSERT INTO product_images (id, data) VALUES (?, ?)").bind(id, storedData).run();
    return Response.json({ imageUrl: `/api/product-images/${id}` }, { status: 201 });
  } catch {
    return Response.json({ error: "بارگذاری تصویر ممکن نشد" }, { status: 503 });
  }
}
