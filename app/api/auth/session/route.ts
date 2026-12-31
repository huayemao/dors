import { NextRequest, NextResponse } from "next/server";
import {
  attachAuthCookie,
  isBasicAuthenticated,
  isSessionCookieAuthenticated,
} from "@/lib/server/isAuthenticated";

export async function GET(request: NextRequest): Promise<Response> {
  const hasBasicAuth = isBasicAuthenticated(request);
  const hasCookieAuth = isSessionCookieAuthenticated(request);
  const authenticated = hasBasicAuth || hasCookieAuth;

  const response = NextResponse.json(
    { authenticated },
    { headers: { "Cache-Control": "no-store" } }
  );

  if (hasBasicAuth && !hasCookieAuth) {
    attachAuthCookie(request, response);
  }

  return response;
}

export async function POST(request: NextRequest): Promise<Response> {
  const hasBasicAuth = isBasicAuthenticated(request);
  const hasCookieAuth = isSessionCookieAuthenticated(request);

  if (!hasBasicAuth && !hasCookieAuth) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Dors"' },
    });
  }

  const response = NextResponse.json(
    { authenticated: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  attachAuthCookie(request, response);
  return response;
}
