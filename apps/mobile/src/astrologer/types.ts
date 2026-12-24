/**
 * Astrologer Mode DTOs (UI / mock service).
 * Scoped to the signed-in astrologer only — never investor opex or peers.
 *
 * Payout account fields are OWN-SCOPE ONLY — never projected into marketplace
 * directory or investor aggregate APIs.
 */

export type BookingStatus =
  | "pending_verification"
  | "confirmed"
  | "completed"
  | "cancelled";

export type ReadingPeriod = "weekly" | "monthly" | "yearly";

export type RegistrationFeeStatus = "unpaid" | "paid" | "waived";

/** Specialty chips on the registration form. */
export const ASTROLOGER_SPECIALTIES = [
  "mahabote",
  "kp",
  "horoscope",
  "remedies",
  "love",
  "career",
  "education",
  "health",
] as const;
export type AstrologerSpecialty = (typeof ASTROLOGER_SPECIALTIES)[number];

export const ASTROLOGER_LANGS = ["my", "en", "zh"] as const;
export type AstrologerLang = (typeof ASTROLOGER_LANGS)[number];

/** Payout rails (private — not public marketplace). */
export const PAYOUT_METHODS = [
  "kbzpay",
  "wavepay",
  "ayapay",
  "mmqr",
  "bank",
] as const;
export type PayoutMethod = (typeof PAYOUT_METHODS)[number];

/** Registration fee payment rails (B2B / off-app style). */
export const REGISTRATION_PAYMENT_METHODS = [
  "kbzpay",
  "wavepay",
  "ayapay",
  "mmqr",
] as const;
export type RegistrationPaymentMethod =
  (typeof REGISTRATION_PAYMENT_METHODS)[number];

export const ANNUAL_REGISTRATION_FEE_MMK = 10000;
/** Renew banner when expiry is within this many days. */
export const REGISTRATION_RENEW_WINDOW_DAYS = 30;

export type AstrologerPayoutDetails = {
  method: PayoutMethod;
  accountName: string;
  accountNumber: string;
  /** Optional QR image URL / placeholder path. */
  qrUrl: string | null;
  verified: boolean;
};

export type AstrologerOwnProfile = {
  userId: string;
  displayName: string;
  /**
   * Unique public handle. Present only after approval.
   * Used for https://astro.t1system.uk/a/{public_slug}?src=qr
   */
  publicSlug: string | null;
  phoneE164: string | null;
  email: string | null;
  cityRegion: string | null;
  avatarUrl: string | null;
  bio: string;
  specialties: AstrologerSpecialty[];
  languages: AstrologerLang[];
  experienceYears: number;
  proofNotes: string | null;
  consultationFeeMmk: number;
  /** Platform commission in basis points (default 1000 = 10%). */
  commissionBp: number;
  capacityLimit: number;
  currentActive: number;
  availabilityNote: string;
  bannerFeatured: boolean;
  registrationFeeStatus: RegistrationFeeStatus;
  registrationFeeMmk: number;
  registrationPaidAt: string | null;
  registrationExpiresAt: string | null;
  profileCompletenessPct: number;
  verificationLabel: string;
  /**
   * PRIVATE — own dashboard / registration only.
   * Must never appear in marketplace or investor payloads.
   */
  payout: AstrologerPayoutDetails | null;
};

export type AssignedClient = {
  id: string;
  displayName: string;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  /** Optional progressive fields. */
  birthTime: string | null;
  birthCity: string | null;
  latitude?: number | null;
  longitude?: number | null;
  weekdayName?: string | null;
  age?: number | null;
  luckyColorName?: string | null;
  luckyNumber?: number | null;
  readingText?: string | null;
  notes?: string | null;
  timezone?: string | null;
  chart?: import("@/utils/astroChartCalculator").AstroChartResult | null;
  /** Client chat language; translation default target. */
  preferredLang: "my" | "en" | "zh";
  assignedAt: string;
  assignmentSource: "auto" | "admin" | "user-choice";
};

export type AstrologerReadingNote = {
  id: string;
  clientId: string;
  clientName: string;
  period: ReadingPeriod;
  notes: string;
  remedies: string;
  warnings: string;
  dos: string;
  donts: string;
  updatedAt: string;
  sentAt: string | null;
};

export type AstrologerBooking = {
  id: string;
  clientId: string;
  clientName: string;
  slotLabel: string;
  status: BookingStatus;
  feeMmk: number;
  /** Astrologer net after commission — never shows investor ledger. */
  payoutMmk: number;
  chatThreadId: string | null;
};

export type ChatLang = "my" | "en" | "zh-CN";

export type ChatMessage = {
  id: string;
  threadId: string;
  sender: "astrologer" | "client";
  /** Text shown in the thread (translated when a translation was sent). */
  body: string;
  sentAt: string;
  originalText: string;
  originalLang: ChatLang;
  translatedText: string | null;
  translatedLang: ChatLang | null;
};

export type ChatSendPayload = {
  body: string;
  originalText: string;
  originalLang: ChatLang;
  translatedText: string | null;
  translatedLang: ChatLang | null;
};

export type PayoutHistoryRow = {
  id: string;
  periodKey: string;
  weekStartDate?: string;
  weekEndDate?: string;
  grossMmk: number;
  commissionMmk: number;
  /** Net = astrologer_payout_mmk for this period. */
  netMmk: number;
  status: "pending" | "paid" | "payout_pending" | "paid_out";
  transferRef?: string | null;
};

export type UpcomingMondayPayout = {
  status: "payout_pending";
  weekStartDate: string;
  weekEndDate: string;
  netPayout90pctMmk: number;
  estimated?: boolean;
};

export type AstrologerOverview = {
  todayBookings: AstrologerBooking[];
  unreadChatCount: number;
  pendingBookingCount: number;
  currentActive: number;
  capacityLimit: number;
  /** Current month consultation payout (astrologer_payout_mmk). */
  monthPayoutMmk: number;
  bannerFeatured: boolean;
  registrationExpiresAt: string | null;
  /** True when expiry is within REGISTRATION_RENEW_WINDOW_DAYS. */
  registrationNearExpiry: boolean;
};

export type AstrologerDashboardBundle = {
  profile: AstrologerOwnProfile;
  overview: AstrologerOverview;
  clients: AssignedClient[];
  readings: AstrologerReadingNote[];
  bookings: AstrologerBooking[];
  payouts: PayoutHistoryRow[];
  upcomingMondayPayout: UpcomingMondayPayout | null;
};

export type AstrologerRegistrationDraft = {
  displayName: string;
  phoneE164: string;
  email: string;
  cityRegion: string;
  avatarUrl: string;
  bio: string;
  specialties: AstrologerSpecialty[];
  languages: AstrologerLang[];
  experienceYears: number;
  proofNotes: string;
  consultationFeeMmk: number;
  capacityLimit: number;
  registrationPaymentMethod: RegistrationPaymentMethod;
  payoutMethod: PayoutMethod;
  payoutAccountName: string;
  payoutAccountNumber: string;
  payoutQrUrl: string;
  acceptedTermsAndCommission: boolean;
  paymentTransactionId: string;
  paymentSlipMime: string;
  paymentSlipBase64: string;
};

export type AstrologerRegistrationResult = {
  status: "pending";
  registrationFeeMmk: number;
  registrationPaidAt: string;
  registrationExpiresAt: string;
  transactionId: string;
};

export type LoadState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "ready"; data: T };

/** Keys that must never leave the own-scope / admin private surface. */
export const PRIVATE_PAYOUT_KEYS = [
  "payout",
  "payoutMethod",
  "payoutAccountName",
  "payoutAccountNumber",
  "payoutQrUrl",
  "payoutVerified",
  "payout_method",
  "payout_account_name",
  "payout_account_number",
  "payout_qr_url",
  "payout_verified",
] as const;
