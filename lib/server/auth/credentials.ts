import crypto from "crypto";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import {
  AUTH_COOKIE_NAME,
  type AuthSessionPayload,
  verifyAuthJwt,
} from "@/lib/server/utils/auth";

export const ADMIN_CREDENTIALS_KEY = "admin_auth_credentials";
export const DEFAULT_PRESET_USERNAME = "admin";
export const DEFAULT_PRESET_PASSWORD = "dors123456";

const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS: crypto.ScryptOptions = {
  N: 16384,
  r: 8,
  p: 1,
};

export interface StoredAdminCredentials {
  username: string;
  passwordHash: string;
  salt: string;
  version: number;
  updatedAt: string;
}

function scryptAsync(
  password: string,
  salt: string
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(
      password,
      salt,
      SCRYPT_KEYLEN,
      SCRYPT_PARAMS,
      (err, derivedKey) => {
        if (err) reject(err);
        else resolve(derivedKey);
      }
    );
  });
}

async function hashPassword(
  password: string,
  existingSalt?: string
): Promise<{ salt: string; passwordHash: string }> {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const derived = await scryptAsync(password, salt);
  return {
    salt,
    passwordHash: derived.toString("hex"),
  };
}

function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function resolveInitialPresetCredentials(): {
  username: string;
  password: string;
} {
  if (process.env.ADMIN_PRESET_PASSWORD) {
    return {
      username: (process.env.ADMIN_USERNAME || DEFAULT_PRESET_USERNAME).trim(),
      password: process.env.ADMIN_PRESET_PASSWORD,
    };
  }

  const legacyBasic = process.env.HTTP_BASIC_AUTH;
  if (legacyBasic) {
    const sep = legacyBasic.indexOf(":");
    if (sep > 0 && sep < legacyBasic.length - 1) {
      return {
        username: legacyBasic.slice(0, sep).trim(),
        password: legacyBasic.slice(sep + 1),
      };
    }
  }

  return {
    username: DEFAULT_PRESET_USERNAME,
    password: DEFAULT_PRESET_PASSWORD,
  };
}

function parseStoredCredentials(raw: unknown): StoredAdminCredentials | null {
  if (!raw) return null;
  let obj: any = raw;
  if (typeof raw === "string") {
    try {
      obj = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (
    obj &&
    typeof obj === "object" &&
    typeof obj.username === "string" &&
    typeof obj.passwordHash === "string" &&
    typeof obj.salt === "string"
  ) {
    return {
      username: obj.username,
      passwordHash: obj.passwordHash,
      salt: obj.salt,
      version: typeof obj.version === "number" ? obj.version : 1,
      updatedAt:
        typeof obj.updatedAt === "string"
          ? obj.updatedAt
          : new Date().toISOString(),
    };
  }
  return null;
}

/**
 * Loads stored salted-scrypt admin credentials from Prisma `settings`,
 * automatically bootstrapping from initial preset credentials on first run.
 */
export async function getOrSeedAdminCredentials(): Promise<StoredAdminCredentials> {
  const existing = await prisma.settings.findUnique({
    where: { key: ADMIN_CREDENTIALS_KEY },
  });

  const parsed = parseStoredCredentials(existing?.value);
  if (parsed) {
    return parsed;
  }

  const preset = resolveInitialPresetCredentials();
  const { salt, passwordHash } = await hashPassword(preset.password);
  const seeded: StoredAdminCredentials = {
    username: preset.username,
    passwordHash,
    salt,
    version: 1,
    updatedAt: new Date().toISOString(),
  };

  await prisma.settings.upsert({
    where: { key: ADMIN_CREDENTIALS_KEY },
    update: { value: seeded as any },
    create: { key: ADMIN_CREDENTIALS_KEY, value: seeded as any },
  });

  return seeded;
}

export async function verifyAdminLogin(
  username: string,
  password: string
): Promise<StoredAdminCredentials | null> {
  const creds = await getOrSeedAdminCredentials();
  const { passwordHash: candidateHash } = await hashPassword(
    password,
    creds.salt
  );

  const userMatch = timingSafeEqualStr(username.trim(), creds.username);
  const passMatch = timingSafeEqualStr(candidateHash, creds.passwordHash);

  if (!userMatch || !passMatch) {
    return null;
  }
  return creds;
}

export async function updateAdminCredentials({
  currentPassword,
  newPassword,
  newUsername,
}: {
  currentPassword: string;
  newPassword: string;
  newUsername?: string;
}): Promise<
  | { ok: true; credentials: StoredAdminCredentials }
  | { ok: false; error: string }
> {
  if (!newPassword || newPassword.length < 8) {
    return { ok: false, error: "新密码长度不能少于 8 位" };
  }

  const creds = await getOrSeedAdminCredentials();
  const { passwordHash: currentCandidate } = await hashPassword(
    currentPassword,
    creds.salt
  );

  if (!timingSafeEqualStr(currentCandidate, creds.passwordHash)) {
    return { ok: false, error: "当前密码不正确" };
  }

  const nextUsername = (newUsername ?? creds.username).trim();
  if (!nextUsername) {
    return { ok: false, error: "登录账号不能为空" };
  }

  const { salt, passwordHash } = await hashPassword(newPassword);
  const nextCreds: StoredAdminCredentials = {
    username: nextUsername,
    passwordHash,
    salt,
    version: creds.version + 1,
    updatedAt: new Date().toISOString(),
  };

  await prisma.settings.upsert({
    where: { key: ADMIN_CREDENTIALS_KEY },
    update: { value: nextCreds as any },
    create: { key: ADMIN_CREDENTIALS_KEY, value: nextCreds as any },
  });

  return { ok: true, credentials: nextCreds };
}

/**
 * Server Component / Route Handler helper that verifies the HttpOnly JWT cookie
 * AND checks `version` against stored credentials so password rotation revokes old sessions.
 */
export async function getServerSession(): Promise<AuthSessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyAuthJwt(token);
    if (!payload) return null;

    const creds = await getOrSeedAdminCredentials();
    if (payload.version !== creds.version) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function isServerAuthenticated(): Promise<boolean> {
  const session = await getServerSession();
  return Boolean(session);
}
