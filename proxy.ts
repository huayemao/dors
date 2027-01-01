import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { verifyRequestSession } from "./lib/server/isAuthenticated";

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const method = req.method;

  // Explicitly public read-only & auth endpoints
  const isPublicGetPost = pathname === "/api/getPost" && method === "POST";
  const isPublicSearch = pathname === "/api/search" && method === "POST";
  const isPublicAuthEndpoint =
    (pathname === "/api/auth/session" && method === "GET") ||
    (pathname === "/api/auth/login" && method === "POST") ||
    (pathname === "/api/auth/logout" && method === "POST");
  const isPublicFileRead =
    (pathname.startsWith("/api/files/") || pathname === "/api/files") &&
    method === "GET" &&
    !pathname.startsWith("/api/files/migrate");

  const isPublicRoute =
    isPublicGetPost ||
    isPublicSearch ||
    isPublicAuthEndpoint ||
    isPublicFileRead;

  if (isPublicRoute) {
    return NextResponse.next();
  }

  const session = await verifyRequestSession(req);

  if (!session) {
    // API endpoints return clean 401 JSON (never WWW-Authenticate Basic!)
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "未登录或会话已过期" },
        { status: 401 }
      );
    }

    // Protected pages redirect smoothly to /login?next=...
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = `?next=${encodeURIComponent(
      pathname + (req.nextUrl.search || "")
    )}`;
    return NextResponse.redirect(loginUrl, 307);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/protected/:path*",
    "/api/:path*",
    "/admin/:path*",
    "/diaries/:path*",
  ],
};
