import { NextRequest, NextResponse } from "next/server";

const PRIVATE_PREFIXES = [
  "/admin",
  "/messages",
  "/account",
  "/cart",
  "/checkout",
  "/orders",
  "/login",
  "/register",
];

export function proxy(req: NextRequest) {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    let foreign = req.headers.get("sec-fetch-site") === "cross-site";
    if (origin) {
      try {
        foreign ||= new URL(origin).host !== host;
      } catch {
        foreign = true;
      }
    }
    if (foreign)
      return NextResponse.json(
        { error: "درخواست از مبدأ غیرمجاز است" },
        { status: 403 },
      );
  }

  const response = NextResponse.next();
  const pathname = req.nextUrl.pathname;
  const isPrivate =
    pathname.startsWith("/api/") ||
    PRIVATE_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(prefix + "/"),
    );

  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Content-Type-Options", "nosniff");
  if (isPrivate) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/admin/:path*",
    "/messages/:path*",
    "/account/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/login",
    "/register",
  ],
};
