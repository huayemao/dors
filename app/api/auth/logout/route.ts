import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/server/utils/auth";

export async function POST(request: NextRequest): Promise<Response> {
  const response = NextResponse.json(
    { authenticated: false },
    { headers: { "Cache-Control": "no-store" } }
  );
  clearSessionCookie(request, response);
  return response;
}
