import type { MarketplaceAstrologer } from "./types";

export type PublicAstrologerDto = {
  id?: string;
  userId?: string;
  name?: string;
  publicSlug?: string | null;
  verified?: boolean;
  specialties?: string[];
  experienceYears?: number;
  languages?: Array<"my" | "en" | "zh">;
  rating?: number;
  reviewCount?: number;
  sessionPriceMmk?: number;
  badges?: Array<"featured" | "boosted">;
  status?: MarketplaceAstrologer["status"];
  listed?: boolean;
  active?: boolean;
  registrationExpiresAt?: string;
};

const PRIVATE_KEYS = [
  "payoutMethod",
  "payoutAccountName",
  "payoutAccountNumber",
  "payout_method",
  "payout_account_name",
  "payout_account_number",
  "payout_qr_url",
  "payout_verified",
  "paymentSlip",
] as const;

export function mapPublicAstrologer(
  row: PublicAstrologerDto,
): MarketplaceAstrologer | null {
  if (row.status && row.status !== "approved") return null;
  if (row.listed === false || row.active === false) return null;
  const name = row.name?.trim();
  if (!name) return null;
  return {
    id: row.id || row.userId || name,
    name,
    publicSlug: row.publicSlug ?? null,
    verified: row.verified !== false,
    specialties: Array.isArray(row.specialties) ? row.specialties : [],
    experienceYears: Number(row.experienceYears) || 0,
    languages:
      Array.isArray(row.languages) && row.languages.length > 0
        ? row.languages
        : ["my"],
    rating: Number(row.rating) || 0,
    reviewCount: Number(row.reviewCount) || 0,
    sessionPriceMmk: Number(row.sessionPriceMmk) || 0,
    badges: Array.isArray(row.badges) ? row.badges : [],
    status: "approved",
    registrationExpiresAt:
      row.registrationExpiresAt || new Date(Date.now() + 86400000).toISOString(),
  };
}

export function mapPublicAstrologerList(
  rows: PublicAstrologerDto[],
): MarketplaceAstrologer[] {
  return rows
    .map((row) => {
      for (const key of PRIVATE_KEYS) {
        if (key in (row as Record<string, unknown>)) {
          throw new Error(`PAYOUT_LEAK:${key}`);
        }
      }
      return mapPublicAstrologer(row);
    })
    .filter((row): row is MarketplaceAstrologer => Boolean(row));
}
