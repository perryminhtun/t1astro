import type { MarketplaceAstrologer } from "./types";

/**
 * Mock approved-astrologer directory for Phase 2 UI.
 * Pending/rejected profiles are intentionally omitted.
 */
export const APPROVED_ASTROLOGERS: readonly MarketplaceAstrologer[] = [
  {
    id: "ast-001",
    name: "Saya Min Htet",
    verified: true,
    specialties: ["love", "family", "remedies"],
    experienceYears: 18,
    languages: ["my", "en"],
    rating: 4.9,
    reviewCount: 214,
    sessionPriceMmk: 45000,
    badges: ["featured"],
    status: "approved",
  },
  {
    id: "ast-002",
    name: "Daw Khin Su",
    verified: true,
    specialties: ["career", "education"],
    experienceYears: 12,
    languages: ["my", "zh"],
    rating: 4.8,
    reviewCount: 156,
    sessionPriceMmk: 38000,
    badges: ["boosted"],
    status: "approved",
  },
  {
    id: "ast-003",
    name: "U Aung Kyaw",
    verified: true,
    specialties: ["remedies", "health", "family"],
    experienceYears: 22,
    languages: ["my"],
    rating: 4.7,
    reviewCount: 301,
    sessionPriceMmk: 50000,
    badges: ["featured", "boosted"],
    status: "approved",
  },
  {
    id: "ast-004",
    name: "Ma Thandar Oo",
    verified: true,
    specialties: ["love", "career"],
    experienceYears: 8,
    languages: ["my", "en", "zh"],
    rating: 4.6,
    reviewCount: 89,
    sessionPriceMmk: 32000,
    badges: [],
    status: "approved",
  },
  {
    id: "ast-005",
    name: "Saya Win Naing",
    verified: true,
    specialties: ["education", "career", "health"],
    experienceYears: 15,
    languages: ["my", "en"],
    rating: 4.5,
    reviewCount: 128,
    sessionPriceMmk: 40000,
    badges: [],
    status: "approved",
  },
  {
    id: "ast-006",
    name: "Daw Aye Aye Moe",
    verified: true,
    specialties: ["love", "remedies"],
    experienceYears: 10,
    languages: ["my", "zh"],
    rating: 4.8,
    reviewCount: 97,
    sessionPriceMmk: 35000,
    badges: ["boosted"],
    status: "approved",
  },
] as const;

export function filterAstrologers(
  list: readonly MarketplaceAstrologer[],
  category: string,
): MarketplaceAstrologer[] {
  if (category === "all") {
    return [...list];
  }
  return list.filter((a) =>
    a.specialties.includes(category as MarketplaceAstrologer["specialties"][number]),
  );
}
