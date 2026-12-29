import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser(true);
  if (!user) {
    return Response.json({ error: "برای مشاهده اطلاعات پرداخت ابتدا وارد حساب شوید" }, {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  // Set STORE_CARD_NUMBER as a Cloudflare Worker secret; never ship it in client bundles or public source.
  const cardNumber = process.env.STORE_CARD_NUMBER?.replace(/\s+/g, "") ?? "";
  if (!/^\d{16}$/.test(cardNumber)) {
    return Response.json({ error: "اطلاعات پرداخت موقتاً در دسترس نیست؛ با فروشگاه تماس بگیرید" }, {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  return Response.json({ cardNumber }, {
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
}
