import { NextResponse } from "next/server";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, { status: 200, ...init });
}

export function jsonError(
  error: string,
  status = 400,
  extra?: Record<string, unknown>
) {
  return NextResponse.json(
    { success: false, error, ...extra },
    { status }
  );
}

/**
 * Parse a positive integer ID from route params, query strings, or form fields.
 * Returns `null` if invalid.
 */
export function parsePositiveInt(
  value: string | number | null | undefined
): number | null {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Parse an HTML checkbox/form string (`"on"` / `"off"` / `"true"` / `"false"`)
 * into an optional boolean.
 */
export function parseProtectedFlag(
  value: string | undefined
): boolean | undefined {
  if (value === undefined) return undefined;
  return value === "on" || value === "true";
}

/**
 * Standard 303 See Other redirect after form POST mutations.
 */
export function redirectSeeOther(request: Request, pathname: string) {
  const origin = request.headers.get("Origin");
  const target = new URL(pathname, origin || request.url);
  return NextResponse.redirect(target, 303);
}
