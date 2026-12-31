import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  attachAuthCookie,
  isBasicAuthenticated,
  isSessionCookieAuthenticated,
} from "./lib/server/isAuthenticated";

export function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const method = req.method;

  // Check if route is explicitly public read-only
  const isPublicGetPost = pathname === "/api/getPost" && method === "POST";
  const isPublicSearch = pathname === "/api/search" && method === "POST";
  const isPublicAuthSessionCheck =
    pathname === "/api/auth/session" && method === "GET";
  const isPublicFileRead =
    (pathname.startsWith("/api/files/") || pathname === "/api/files") &&
    method === "GET" &&
    !pathname.startsWith("/api/files/migrate");

  const isPublicRoute =
    isPublicGetPost ||
    isPublicSearch ||
    isPublicAuthSessionCheck ||
    isPublicFileRead;

  const hasBasicAuth = isBasicAuthenticated(req);
  const hasCookieAuth = isSessionCookieAuthenticated(req);
  const authed = hasBasicAuth || hasCookieAuth;

  if (!isPublicRoute && !authed) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Dors"' },
    });
  }

  const res = NextResponse.next();
  if (hasBasicAuth && !hasCookieAuth) {
    attachAuthCookie(req, res);
  }

  return res;
}

export const config = {
  matcher: ["/protected/:path*", "/api/:path*", "/admin/:path*", "/diaries/:path*"],
};
