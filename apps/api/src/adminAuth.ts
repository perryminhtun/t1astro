import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";

function scrypt(
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, keylen, options, (error, derived) => {
      if (error) reject(error);
      else resolve(derived);
    });
  });
}

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 32;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const HASH_PREFIX = "scrypt";

export type AdminAuthConfig = {
  username?: string;
  passwordHash?: string;
  accessSecret?: string;
};

export type AdminSession = {
  adminId: string;
  username: string;
  role: "admin";
};

export type AdminLoginUser = {
  id: string;
  displayName: string;
  roles: ["admin"];
  primaryRole: "admin";
  onboardingComplete: true;
  astrologerStatus: "none";
};

function safeEqual(left: Buffer, right: Buffer): boolean {
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

function safeEqualText(left: string, right: string): boolean {
  return safeEqual(Buffer.from(left), Buffer.from(right));
}

function b64url(value: Buffer | string): string {
  const buf = typeof value === "string" ? Buffer.from(value) : value;
  return buf.toString("base64url");
}

function parseHash(stored: string): {
  n: number;
  r: number;
  p: number;
  salt: Buffer;
  hash: Buffer;
} | null {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== HASH_PREFIX) return null;
  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (![n, r, p].every((value) => Number.isInteger(value) && value > 0)) {
    return null;
  }
  const saltHex = parts[4];
  const hashHex = parts[5];
  if (!saltHex || !hashHex) return null;
  try {
    const salt = Buffer.from(saltHex, "hex");
    const hash = Buffer.from(hashHex, "hex");
    if (salt.length < 8 || hash.length < 16) return null;
    return { n, r, p, salt, hash };
  } catch {
    return null;
  }
}

/** Create a scrypt hash suitable for ADMIN_PASSWORD_HASH. */
export async function hashAdminPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return [
    HASH_PREFIX,
    String(SCRYPT_N),
    String(SCRYPT_R),
    String(SCRYPT_P),
    salt.toString("hex"),
    derived.toString("hex"),
  ].join("$");
}

export async function verifyAdminPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parsed = parseHash(storedHash);
  if (!parsed) return false;
  try {
    const derived = await scrypt(password, parsed.salt, parsed.hash.length, {
      N: parsed.n,
      r: parsed.r,
      p: parsed.p,
    });
    return safeEqual(derived, parsed.hash);
  } catch {
    return false;
  }
}

export function adminLoginConfigured(config: AdminAuthConfig): boolean {
  return Boolean(
    config.username?.trim() &&
      config.passwordHash?.trim() &&
      config.accessSecret &&
      config.accessSecret.length >= 16,
  );
}

export function adminUserFromUsername(username: string): AdminLoginUser {
  return {
    id: `admin:${username}`,
    displayName: username,
    roles: ["admin"],
    primaryRole: "admin",
    onboardingComplete: true,
    astrologerStatus: "none",
  };
}

function signPayload(secret: string, payloadB64: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function issueAdminToken(
  secret: string,
  username: string,
  now = Date.now(),
): string {
  const payload = b64url(
    JSON.stringify({
      v: 1,
      role: "admin",
      sub: `admin:${username}`,
      username,
      exp: now + TOKEN_TTL_MS,
    }),
  );
  return `${payload}.${signPayload(secret, payload)}`;
}

export function verifyAdminToken(
  secret: string,
  token: string,
  now = Date.now(),
): AdminSession | null {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const expected = signPayload(secret, parts[0]);
  if (!safeEqualText(parts[1], expected)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(parts[0], "base64url").toString("utf8"),
    ) as {
      v?: unknown;
      role?: unknown;
      sub?: unknown;
      username?: unknown;
      exp?: unknown;
    };
    if (payload.v !== 1 || payload.role !== "admin") return null;
    if (typeof payload.sub !== "string" || typeof payload.username !== "string") {
      return null;
    }
    if (typeof payload.exp !== "number" || payload.exp <= now) return null;
    return {
      adminId: payload.sub,
      username: payload.username,
      role: "admin",
    };
  } catch {
    return null;
  }
}

export function readBearerToken(
  authorization: string | string[] | undefined,
): string | null {
  const value = Array.isArray(authorization) ? authorization[0] : authorization;
  if (!value) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(value.trim());
  return match?.[1] ?? null;
}

export function readAdminSession(
  authorization: string | string[] | undefined,
  config: AdminAuthConfig,
  now = Date.now(),
): AdminSession | null {
  if (!adminLoginConfigured(config) || !config.accessSecret) return null;
  const token = readBearerToken(authorization);
  if (!token) return null;
  return verifyAdminToken(config.accessSecret, token, now);
}

export async function authenticateAdminLogin(
  config: AdminAuthConfig,
  username: unknown,
  password: unknown,
): Promise<
  | { ok: true; token: string; user: AdminLoginUser }
  | { ok: false; status: 401 | 503; error: string }
> {
  if (!adminLoginConfigured(config) || !config.accessSecret || !config.username) {
    return { ok: false, status: 503, error: "admin_login_unavailable" };
  }
  if (typeof username !== "string" || typeof password !== "string") {
    return { ok: false, status: 401, error: "invalid_credentials" };
  }
  const trimmedUser = username.trim();
  const usernameOk = safeEqualText(trimmedUser, config.username.trim());
  const passwordOk = await verifyAdminPassword(
    password,
    config.passwordHash ?? "",
  );
  if (!trimmedUser || !password || !usernameOk || !passwordOk) {
    return { ok: false, status: 401, error: "invalid_credentials" };
  }
  return {
    ok: true,
    token: issueAdminToken(config.accessSecret, config.username.trim()),
    user: adminUserFromUsername(config.username.trim()),
  };
}
