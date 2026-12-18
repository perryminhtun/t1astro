import type { AuthSessionUser } from "@t1astro/shared";

/**
 * DEV-ONLY mock auth profiles for local navigation demos.
 * Never shipped as a production role picker — gated by `__DEV__` at call sites.
 */
export type DevFixtureId =
  | "user_needs_onboarding"
  | "user_ready"
  | "astrologer_pending"
  | "astrologer_approved"
  | "astrologer_suspended"
  | "astrologer_rejected"
  | "astrologer_none"
  | "investor"
  | "admin"
  | "multi_admin_user";

export type DevFixture = {
  id: DevFixtureId;
  label: string;
  user: AuthSessionUser;
};

export const DEV_AUTH_FIXTURES: readonly DevFixture[] = [
  {
    id: "user_needs_onboarding",
    label: "User (needs DOB on calculator)",
    user: {
      id: "dev-user-onboard",
      displayName: "Maya",
      roles: ["user"],
      primaryRole: "user",
      onboardingComplete: false,
      astrologerStatus: "none",
      dobDay: null,
      dobMonth: null,
      dobYear: null,
    },
  },
  {
    id: "user_ready",
    label: "User (calculator home + DOB)",
    user: {
      id: "dev-user-ready",
      displayName: "Ko Ko",
      roles: ["user"],
      primaryRole: "user",
      onboardingComplete: true,
      astrologerStatus: "none",
      dobDay: 15,
      dobMonth: 3,
      dobYear: 1995,
    },
  },
  {
    id: "astrologer_pending",
    label: "Astrologer (pending)",
    user: {
      id: "dev-ast-pending",
      displayName: "Saya Pending",
      roles: ["user", "astrologer"],
      primaryRole: "astrologer",
      onboardingComplete: true,
      astrologerStatus: "pending",
    },
  },
  {
    id: "astrologer_approved",
    label: "Astrologer (approved)",
    user: {
      id: "dev-ast-ok",
      displayName: "Saya Approved",
      roles: ["user", "astrologer"],
      primaryRole: "astrologer",
      onboardingComplete: true,
      astrologerStatus: "approved",
    },
  },
  {
    id: "astrologer_suspended",
    label: "Astrologer (suspended)",
    user: {
      id: "dev-ast-susp",
      displayName: "Saya Suspended",
      roles: ["user", "astrologer"],
      primaryRole: "astrologer",
      onboardingComplete: true,
      astrologerStatus: "suspended",
    },
  },
  {
    id: "astrologer_rejected",
    label: "Astrologer (rejected → register)",
    user: {
      id: "dev-ast-rej",
      displayName: "Saya Rejected",
      roles: ["user", "astrologer"],
      primaryRole: "astrologer",
      onboardingComplete: true,
      astrologerStatus: "rejected",
      phoneE164: "+959700000001",
      email: "rejected@example.com",
    },
  },
  {
    id: "astrologer_none",
    label: "Astrologer (none → register)",
    user: {
      id: "dev-ast-none",
      displayName: "Saya New",
      roles: ["user", "astrologer"],
      primaryRole: "astrologer",
      onboardingComplete: true,
      astrologerStatus: "none",
      phoneE164: "+959700000002",
      email: "saya.new@example.com",
    },
  },
  {
    id: "investor",
    label: "Investor (70/30 read-only)",
    user: {
      id: "dev-investor",
      displayName: "Investor Demo",
      roles: ["investor"],
      primaryRole: "investor",
      onboardingComplete: true,
      astrologerStatus: "none",
    },
  },
  {
    id: "admin",
    label: "Admin",
    user: {
      id: "dev-admin",
      displayName: "Admin Demo",
      roles: ["admin"],
      primaryRole: "admin",
      onboardingComplete: true,
      astrologerStatus: "none",
    },
  },
  {
    id: "multi_admin_user",
    label: "Multi-role (admin wins priority)",
    user: {
      id: "dev-multi",
      displayName: "Multi Role",
      roles: ["user", "admin", "investor"],
      // primary omitted on purpose — resolvePrimaryRole -> admin
      onboardingComplete: true,
      astrologerStatus: "none",
    },
  },
] as const;
