import { NextResponse, type NextRequest } from "next/server";

/**
 * Light gate for /admin: bounces visitors without any session cookie to the login page.
 * Real verification (signature / Supabase user + role) happens server-side in the admin layout
 * and in every server action — this only avoids rendering work for anonymous requests.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin/login")) return NextResponse.next();
  const hasSession = req.cookies.has("s7_admin") || req.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
  if (!hasSession) return NextResponse.redirect(new URL("/admin/login", req.url));
  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
