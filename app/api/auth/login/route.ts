import { NextRequest, NextResponse } from "next/server";
import { verifyAdminLogin } from "@/lib/server/auth/credentials";
import {
  AUTH_COOKIE_MAX_AGE,
  attachSessionCookie,
  signAuthJwt,
} from "@/lib/server/utils/auth";

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 6;
const failedAttemptsByIp = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const recent = (failedAttemptsByIp.get(ip) || []).filter(
    (ts) => now - ts < WINDOW_MS
  );
  if (recent.length === 0) {
    failedAttemptsByIp.delete(ip);
  } else {
    failedAttemptsByIp.set(ip, recent);
  }

  if (recent.length >= MAX_ATTEMPTS) {
    const oldest = recent[0];
    const retryAfterSec = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(ip: string) {
  const now = Date.now();
  const recent = (failedAttemptsByIp.get(ip) || []).filter(
    (ts) => now - ts < WINDOW_MS
  );
  recent.push(now);
  failedAttemptsByIp.set(ip, recent);
}

function clearFailedAttempts(ip: string) {
  failedAttemptsByIp.delete(ip);
}

export async function POST(request: NextRequest): Promise<Response> {
  const ip = getClientIp(request);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `登录尝试过于频繁，请 ${Math.ceil(limit.retryAfterSec / 60)} 分钟后再试`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  let body: { username?: string; password?: string; remember?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const username = (body.username || "").trim();
  const password = body.password || "";

  if (!username || !password) {
    return NextResponse.json(
      { error: "请输入账号和密码" },
      { status: 400 }
    );
  }

  const creds = await verifyAdminLogin(username, password);
  if (!creds) {
    recordFailedAttempt(ip);
    return NextResponse.json(
      { error: "账号或密码错误" },
      { status: 401 }
    );
  }

  clearFailedAttempts(ip);

  const maxAge =
    body.remember === false ? 60 * 60 * 24 : AUTH_COOKIE_MAX_AGE;
  const token = await signAuthJwt(
    { username: creds.username, version: creds.version },
    maxAge
  );

  const response = NextResponse.json(
    { authenticated: true, username: creds.username },
    { headers: { "Cache-Control": "no-store" } }
  );
  attachSessionCookie(request, response, token, maxAge);
  return response;
}
