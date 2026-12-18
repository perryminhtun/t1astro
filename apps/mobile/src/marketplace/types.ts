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
 */
export type MarketplaceAstrologer = {
  id: string;
  /** Display name (stable across locales for fixtures). */
  name: string;
  verified: boolean;
  /** Categories this astrologer covers (excluding `all`). */
  specialties: Exclude<MarketplaceCategory, "all">[];
  experienceYears: number;
  /** Language codes spoken (my / en / zh). */
  languages: Array<"my" | "en" | "zh">;
  rating: number;
  reviewCount: number;
  /** Consultation / booking session price in MMK. */
  sessionPriceMmk: number;
  badges: AstrologerBadge[];
  /** Only approved profiles appear in the directory. */
  status: "approved";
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
