/** In-memory admin access token issued by POST /v1/auth/admin/login. */
let adminAccessToken: string | null = null;

export function setAdminAccessToken(token: string | null): void {
  adminAccessToken = token?.trim() ? token.trim() : null;
}

export function getAdminAccessToken(): string | null {
  return adminAccessToken;
}

export function clearAdminAccessToken(): void {
  adminAccessToken = null;
}
