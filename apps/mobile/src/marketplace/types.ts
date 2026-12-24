/** Specialty / filter categories for the Phase 2 directory. */
export type MarketplaceCategory =
  | "all"
  | "love"
  | "career"
  | "education"
  | "remedies"
  | "health"
  | "family";

export type AstrologerBadge = "featured" | "boosted";

/**
 * Approved-astrologer directory row (fixture / future API DTO).
 * Pricing is MMK session/booking oriented — not USD/min.
 *
 * NEVER includes payout_method / payout_account_* / payout_qr_url /
 * payout_verified — those stay on private astrologer_profiles only.
 */
export type MarketplaceAstrologer = {
  id: string;
  /** Display name (stable across locales for fixtures). */
  name: string;
  /** Unique public handle when approved; used by /a/{public_slug}. */
  publicSlug: string | null;
  verified: boolean;
  /** Categories this astrologer covers (excluding `all`). Live rows may include extra registration specialties. */
  specialties: string[];
  experienceYears: number;
  /** Language codes spoken (my / en / zh). */
  languages: Array<"my" | "en" | "zh">;
  rating: number;
  reviewCount: number;
  /** Consultation / booking session price in MMK. */
  sessionPriceMmk: number;
  badges: AstrologerBadge[];
  /**
   * Directory eligibility: only `approved` rows with
   * registrationExpiresAt > now() are listed (see listMarketplaceAstrologers).
   */
  status: "approved" | "pending" | "rejected" | "suspended";
  /** ISO timestamp; directory requires this > now. */
  registrationExpiresAt: string;
};

export const MARKETPLACE_CATEGORIES: readonly MarketplaceCategory[] = [
  "all",
  "love",
  "career",
  "education",
  "remedies",
  "health",
  "family",
] as const;
