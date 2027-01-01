import { NextRequest, NextResponse } from "next/server";
import { getOrSeedAdminCredentials } from "@/lib/server/auth/credentials";
import {
  clearSessionCookie,
  verifyRequestSession,
} from "@/lib/server/utils/auth";

export async function GET(request: NextRequest): Promise<Response> {
  const session = await verifyRequestSession(request);
  if (!session) {
    return NextResponse.json(
      { authenticated: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const creds = await getOrSeedAdminCredentials();
  if (session.version !== creds.version) {
    const expiredRes = NextResponse.json(
      { authenticated: false },
      { headers: { "Cache-Control": "no-store" } }
    );
    clearSessionCookie(request, expiredRes);
    return expiredRes;
  }

  return NextResponse.json(
    { authenticated: true, username: creds.username },
    { headers: { "Cache-Control": "no-store" } }
  );
}
