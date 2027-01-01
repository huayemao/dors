import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";

export const AUTH_COOKIE_NAME = "dors_auth_session";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const JWT_ISSUER = "dors";
const JWT_AUDIENCE = "dors-admin";

export interface AuthSessionPayload {
  username: string;
  version: number;
}

let cachedSecretKey: Uint8Array | null = null;

async function getJwtSecretKey(): Promise<Uint8Array> {
  if (cachedSecretKey) return cachedSecretKey;

  const rawSecret =
    process.env.AUTH_SECRET ||
    process.env.HTTP_BASIC_AUTH ||
    process.env.DATABASE_URL ||
    "dors-fallback-secret-please-set-auth-secret";

  const encoded = new TextEncoder().encode(`dors-jwt-v2:${rawSecret}`);
  // Hash to a uniform 256-bit key using Web Crypto (works in both Edge and Node)
  const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
  cachedSecretKey = new Uint8Array(digest);
  return cachedSecretKey;
}

export async function signAuthJwt(
  payload: AuthSessionPayload,
  maxAgeSeconds: number = AUTH_COOKIE_MAX_AGE
): Promise<string> {
  const secret = await getJwtSecretKey();
  const now = Math.floor(Date.now() / 1000);

  return new SignJWT({
    role: "admin",
    ver: payload.version,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.username)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt(now)
    .setExpirationTime(now + maxAgeSeconds)
    .sign(secret);
}

export async function verifyAuthJwt(
  token: string | undefined | null
): Promise<AuthSessionPayload | null> {
  if (!token) return null;
  try {
    const secret = await getJwtSecretKey();
    const { payload } = await jwtVerify(token, secret, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string" || !payload.sub) {
      return null;
    }
    const version =
      typeof payload.ver === "number" && Number.isFinite(payload.ver)
        ? payload.ver
        : 1;

    return {
      username: payload.sub,
      version,
    };
  } catch {
    return null;
  }
}

export async function verifyRequestSession(
  req: NextRequest
): Promise<AuthSessionPayload | null> {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  return verifyAuthJwt(token);
}

export async function isAuthenticated(req: NextRequest): Promise<boolean> {
  const session = await verifyRequestSession(req);
  return Boolean(session);
}

function isHttpsRequest(req: NextRequest): boolean {
  const forwardedProto = req.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim() === "https";
  }
  return req.nextUrl.protocol === "https:";
}

export function attachSessionCookie(
  req: NextRequest,
  res: NextResponse,
  token: string,
  maxAge: number = AUTH_COOKIE_MAX_AGE
): NextResponse {
  res.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure: isHttpsRequest(req),
  });
  return res;
}

export function clearSessionCookie(
  req: NextRequest,
  res: NextResponse
): NextResponse {
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isHttpsRequest(req),
  });
  return res;
}
