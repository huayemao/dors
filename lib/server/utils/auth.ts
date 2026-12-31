import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import crypto from "crypto";

export const AUTH_COOKIE_NAME = "dors_auth_session";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const TOKEN_VERSION = "v1";

function getAuthConfig() {
  const raw = process.env.HTTP_BASIC_AUTH;
  if (!raw) {
    return null;
  }

  const separatorIndex = raw.indexOf(":");
  if (separatorIndex <= 0 || separatorIndex === raw.length - 1) {
    return null;
  }

  return {
    raw,
    user: raw.slice(0, separatorIndex),
    pass: raw.slice(separatorIndex + 1),
  };
}

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isBasicAuthenticated(req: NextRequest): boolean {
  const config = getAuthConfig();
  if (!config) {
    return false;
  }

  const authheader =
    req.headers.get("authorization") || req.headers.get("Authorization");

  if (!authheader || !authheader.startsWith("Basic ")) {
    return false;
  }

  try {
    const decoded = Buffer.from(authheader.split(" ")[1], "base64").toString(
      "utf-8"
    );
    const separatorIndex = decoded.indexOf(":");
    if (separatorIndex < 0) {
      return false;
    }
    const user = decoded.slice(0, separatorIndex);
    const pass = decoded.slice(separatorIndex + 1);

    return (
      timingSafeEqualString(user, config.user) &&
      timingSafeEqualString(pass, config.pass)
    );
  } catch {
    return false;
  }
}

export function isSessionCookieAuthenticated(req: NextRequest): boolean {
  const config = getAuthConfig();
  if (!config) {
    return false;
  }

  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return false;
  }

  const [version, expiresAtStr, signature] = parts;
  if (version !== TOKEN_VERSION) {
    return false;
  }

  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSignature = signPayload(`${version}.${expiresAtStr}`, config.raw);
  return timingSafeEqualString(signature, expectedSignature);
}

export function isAuthenticated(req: NextRequest): boolean {
  return isBasicAuthenticated(req) || isSessionCookieAuthenticated(req);
}

export function createAuthSessionToken(): string | null {
  const config = getAuthConfig();
  if (!config) {
    return null;
  }

  const expiresAt = Math.floor(Date.now() / 1000) + AUTH_COOKIE_MAX_AGE;
  const payload = `${TOKEN_VERSION}.${expiresAt}`;
  const signature = signPayload(payload, config.raw);
  return `${payload}.${signature}`;
}

function isHttpsRequest(req: NextRequest): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return req.nextUrl.protocol === "https:";
}

export function attachAuthCookie(
  req: NextRequest,
  res: NextResponse
): NextResponse {
  const token = createAuthSessionToken();
  if (!token) {
    return res;
  }

  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE,
    secure: isHttpsRequest(req),
  });
  return res;
}
