import type { AuthSessionUser } from "@t1astro/shared";

import { getApiBaseUrl } from "../config/api";

export type AdminLoginErrorCode =
  | "invalid_credentials"
  | "admin_login_unavailable"
  | "network";

export class AdminLoginError extends Error {
  readonly code: AdminLoginErrorCode;

  constructor(code: AdminLoginErrorCode) {
    super(code);
    this.code = code;
  }
}

export type AdminLoginResult = {
  token: string;
  user: AuthSessionUser;
};

function isAdminUser(value: unknown): value is AuthSessionUser {
  if (!value || typeof value !== "object") return false;
  const user = value as AuthSessionUser;
  return (
    typeof user.id === "string" &&
    Array.isArray(user.roles) &&
    user.roles.includes("admin") &&
    user.primaryRole === "admin"
  );
}

export async function loginAdminWithPassword(
  username: string,
  password: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AdminLoginResult> {
  let response: Response;
  try {
    response = await fetchImpl(`${getApiBaseUrl()}/v1/auth/admin/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    throw new AdminLoginError("network");
  }

  const body = (await response.json().catch(() => ({}))) as {
    error?: string;
    token?: string;
    user?: unknown;
  };

  if (response.status === 401 || body.error === "invalid_credentials") {
    throw new AdminLoginError("invalid_credentials");
  }
  if (
    response.status === 503 ||
    body.error === "admin_login_unavailable"
  ) {
    throw new AdminLoginError("admin_login_unavailable");
  }
  if (!response.ok || typeof body.token !== "string" || !isAdminUser(body.user)) {
    throw new AdminLoginError("network");
  }

  return { token: body.token, user: body.user };
}
