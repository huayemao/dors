import { NextRequest, NextResponse } from "next/server";
import {
  getOrSeedAdminCredentials,
  updateAdminCredentials,
} from "@/lib/server/auth/credentials";
import {
  attachSessionCookie,
  signAuthJwt,
  verifyRequestSession,
} from "@/lib/server/utils/auth";

export async function POST(request: NextRequest): Promise<Response> {
  const session = await verifyRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "未登录或会话已过期" }, { status: 401 });
  }

  const currentCreds = await getOrSeedAdminCredentials();
  if (session.version !== currentCreds.version) {
    return NextResponse.json({ error: "会话已失效，请重新登录" }, { status: 401 });
  }

  let body: {
    currentPassword?: string;
    newPassword?: string;
    newUsername?: string;
  } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  if (!body.currentPassword || !body.newPassword) {
    return NextResponse.json(
      { error: "请填写当前密码与新密码" },
      { status: 400 }
    );
  }

  const result = await updateAdminCredentials({
    currentPassword: body.currentPassword,
    newPassword: body.newPassword,
    newUsername: body.newUsername,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const freshToken = await signAuthJwt({
    username: result.credentials.username,
    version: result.credentials.version,
  });

  const response = NextResponse.json(
    {
      ok: true,
      username: result.credentials.username,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
  attachSessionCookie(request, response, freshToken);
  return response;
}
