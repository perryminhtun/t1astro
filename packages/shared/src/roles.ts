/**
 * App roles from `user_roles` (multi-role). Server is source of truth;
 * client mode switching never grants privilege.
 */
export const APP_ROLES = ["user", "astrologer", "investor", "admin"] as const;
export type AppRole = (typeof APP_ROLES)[number];

/** Admin sub-permissions (nullable on user_roles.permission). */
export const ROLE_PERMISSIONS = ["finance", "content", "support"] as const;
export type RolePermission = (typeof ROLE_PERMISSIONS)[number];

export const ROLE_STATUSES = ["pending", "active", "revoked"] as const;
export type RoleStatus = (typeof ROLE_STATUSES)[number];

/**
 * Astrologer application lifecycle (marketplace / approval flow).
 * - none: never applied
 * - pending: awaiting admin approval
 * - approved: can enter AstrologerDashboard
 * - suspended: blocked — status message + support contact only
 * - rejected: may re-apply (placeholder)
 */
export const ASTROLOGER_STATUSES = [
  "none",
  "pending",
  "approved",
  "suspended",
  "rejected",
] as const;
export type AstrologerStatus = (typeof ASTROLOGER_STATUSES)[number];

/**
 * Deterministic primary-role pick when auth returns `roles[]` without a
 * usable primary. Priority: admin > investor > astrologer > user.
 * Documented choice for mobile root navigator (not last-used).
 */
export const PRIMARY_ROLE_PRIORITY: readonly AppRole[] = [
  "admin",
  "investor",
  "astrologer",
  "user",
] as const;

export function isAppRole(value: unknown): value is AppRole {
  return (
    typeof value === "string" && (APP_ROLES as readonly string[]).includes(value)
  );
}

export function isAstrologerStatus(value: unknown): value is AstrologerStatus {
  return (
    typeof value === "string" &&
    (ASTROLOGER_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Resolve which stack the root navigator should mount.
 * Prefer server `primaryRole` when it is in `roles`; otherwise highest
 * priority role present in `roles`. Empty / missing -> `user`.
 */
export function resolvePrimaryRole(
  roles: readonly AppRole[] | undefined | null,
  primaryRole?: AppRole | null,
): AppRole {
  const list = roles?.length ? [...roles] : (["user"] as AppRole[]);
  if (primaryRole && list.includes(primaryRole)) {
    return primaryRole;
  }
  for (const candidate of PRIMARY_ROLE_PRIORITY) {
    if (list.includes(candidate)) {
      return candidate;
    }
  }
  return "user";
}

/** Profit split (plan D47). Basis points — Investor 70% / Founder 30%. */
export const INVESTOR_SHARE_BP = 7000;
export const FOUNDER_SHARE_BP = 3000;

export type AuthSessionUser = {
  id: string;
  displayName: string;
  /** Active roles from `user_roles` (status=active). */
  roles: AppRole[];
  /** Optional server-provided primary; client still verifies membership. */
  primaryRole?: AppRole | null;
  astrologerStatus?: AstrologerStatus | null;
  /**
   * When false/undefined without DOB, calculator home collects name+DOB
   * inline (D52) — no separate menu hub / forced onboarding route.
   */
  onboardingComplete?: boolean;
  /** Saved DOB parts when known (prefill calculator). */
  dobDay?: number | null;
  dobMonth?: number | null;
  dobYear?: number | null;
  birthTime?: string | null;
  birthCity?: string | null;
  /** Prefill for astrologer registration (phone OTP / Google email). */
  phoneE164?: string | null;
  email?: string | null;
};
