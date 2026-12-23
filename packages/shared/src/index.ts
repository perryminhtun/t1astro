export { apiEnvSchema, type ApiEnv } from "./env.js";
export {
  APP_ROLES,
  ASTROLOGER_STATUSES,
  FOUNDER_SHARE_BP,
  INVESTOR_SHARE_BP,
  PRIMARY_ROLE_PRIORITY,
  ROLE_PERMISSIONS,
  ROLE_STATUSES,
  isAppRole,
  isAstrologerStatus,
  resolvePrimaryRole,
  type AppRole,
  type AstrologerStatus,
  type AuthSessionUser,
  type RolePermission,
  type RoleStatus,
} from "./roles.js";
export {
  TABLET_SHORTEST_SIDE_DP,
  USER_MOBILE_APP_ONLY_MESSAGE,
  astrologerUsesSplitLayout,
  detectClientSurface,
  evaluatePlatformAccess,
  type ClientSurface,
  type DetectSurfaceInput,
  type PlatformAccessDecision,
} from "./platformAccess.js";
export {
  ANNUAL_ASTROLOGER_REGISTRATION_FEE_MMK,
  MAX_PAYMENT_SLIP_BYTES,
  MONTHLY_SUBSCRIPTION_MMK,
  PAYMENT_METHODS,
  PAYOUT_METHODS,
  PLATFORM_COMMISSION_PERCENT,
  SUBSCRIPTION_PLANS,
  T1_ASTRO_RECEIVING_ACCOUNT_NAME,
  T1_ASTRO_RECEIVING_WALLET,
  YEARLY_SUBSCRIPTION_MMK,
  isPaymentMethod,
  isPayoutMethod,
  isSubscriptionPlan,
  subscriptionAmountMmk,
  type PaymentMethod,
  type PayoutMethod,
  type SubscriptionPlan,
} from "./payments.js";
export {
  CONSULTATION_BOOKING_STATUSES,
  PAYOUT_BATCH_STATUSES,
  PAYOUT_TIMEZONE,
  WEEKLY_PAYOUT_COPY_MY,
  completedAtInWeek,
  isConsultationBookingStatus,
  isMondayInYangon,
  isPayoutBatchStatus,
  platformFeeRevenueMmk,
  previousPayoutWeek,
  splitConsultationFee,
  yangonLocalToUtcMs,
  yangonParts,
  yangonWeekContaining,
  type ConsultationBookingStatus,
  type ConsultationSplit,
  type PayoutBatchStatus,
  type PayoutWeek,
  type YangonParts,
} from "./payouts.js";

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
