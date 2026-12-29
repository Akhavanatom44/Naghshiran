import { getRawDb } from "@/db";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  try {
    const db = await getRawDb();
    const image = await db.prepare("SELECT data FROM product_images WHERE id=?").bind(id).first<{ data: string }>();
    if (!image) return new Response(null, { status: 404 });

    let dataUrl = image.data;
    try {
      const variants = JSON.parse(image.data) as { version?: number; large?: string; small?: string };
      if (variants.version === 2 && typeof variants.large === "string" && typeof variants.small === "string") {
        dataUrl = new URL(req.url).searchParams.get("size") === "small" ? variants.small : variants.large;
      }
    } catch {
      // Older records contain a single data URL; keep them readable.
    }

    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
    if (!match) return new Response(null, { status: 415 });
    return new Response(Uint8Array.from(atob(match[2]), (c) => c.charCodeAt(0)), {
      headers: {
        "Content-Type": `image/${match[1]}`,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
