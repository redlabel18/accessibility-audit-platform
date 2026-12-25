import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/scans", "/settings"];

/**
 * Next.js 16 Proxy — OPTIMISTIC navigation guard ONLY.
 *
 * Security notice:
 * This only checks for the presence of the HTTP-only `token` cookie to avoid
 * briefly flashing protected shells to clearly signed-out visitors. It does NOT
 * verify the JWT signature or expiration. The Express backend (`protect`
 * middleware via `GET /api/auth/me` and all `/api/scans/*` endpoints) remains
 * the sole authority for authentication and authorization.
 *
 * Note: We intentionally do NOT redirect away from `/login` or `/register`
 * based on cookie presence, because an expired/invalid cookie would otherwise
 * cause a redirect loop with `AuthGuard`.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtectedRoute = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  const hasTokenCookie = Boolean(request.cookies.get("token")?.value);

  if (!hasTokenCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match application routes only; exclude API rewrites, static assets,
     * and Next.js internals.
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
