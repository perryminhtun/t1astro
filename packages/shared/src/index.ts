export { apiEnvSchema, type ApiEnv } from "./env.js";

/** Supported UI / reading locales (Phase 1). zh = Simplified; zh-CN alias later. */
export const SUPPORTED_LANGS = ["my", "en", "zh"] as const;
export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

/**
 * Auth providers (M0 decision — implement in later milestones):
 * - Google Sign-In
 * - Phone OTP
 * Email OTP / Apple Sign-In are NOT in Phase 1 auth surface.
 */
export const AUTH_PROVIDERS = ["google", "phone"] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

/**
 * Onboarding (M0 decision — UI in later milestones):
 * Step 1 (required): display name + DOB DD/MM/YYYY (Google name may autofill).
 * Step 2 (optional, skippable): birth time + birth city.
 * Phase 1 math remains DOB-only (weekday / Western age / lucky).
 */
export type OnboardingStep1 = {
  displayName: string;
  dobDay: number;
  dobMonth: number;
  dobYear: number;
};

export type OnboardingStep2 = {
  birthTime?: string | null;
  birthCity?: string | null;
};
