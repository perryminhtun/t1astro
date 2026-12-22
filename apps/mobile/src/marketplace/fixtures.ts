import { assertNoPayoutLeak } from "@/astrologer/privacy";

import type { MarketplaceAstrologer } from "./types";

function isoDaysFromNow(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

function isoDaysAgo(days: number): string {
  return isoDaysFromNow(-days);
}

/**
 * Internal mock store (includes non-listable rows for filter tests).
 * Public marketplace must never receive payout_* fields.
 */
type MarketplaceRow = MarketplaceAstrologer & {
  /** Intentionally poisoned private keys — filters must strip these. */
  payout_method?: string;
  payout_account_name?: string;
  payout_account_number?: string;
  payout_qr_url?: string;
  payout_verified?: boolean;
};

const MARKETPLACE_STORE: MarketplaceRow[] = [
  {
    id: "ast-001",
    name: "Saya Min Htet",
    publicSlug: "saya-min-htet",
    verified: true,
    specialties: ["love", "family", "remedies"],
    experienceYears: 18,
    languages: ["my", "en"],
    rating: 4.9,
    reviewCount: 214,
    sessionPriceMmk: 45000,
    badges: ["featured"],
    status: "approved",
    registrationExpiresAt: isoDaysFromNow(200),
    // Poison: must be stripped before public return
    payout_method: "kbzpay",
    payout_account_name: "SECRET",
    payout_account_number: "09SECRET",
    payout_verified: false,
  },
  {
    id: "ast-002",
    name: "Daw Khin Su",
    publicSlug: "daw-khin-su",
    verified: true,
    specialties: ["career", "education"],
    experienceYears: 12,
    languages: ["my", "zh"],
    rating: 4.8,
    reviewCount: 156,
    sessionPriceMmk: 38000,
    badges: ["boosted"],
    status: "approved",
    registrationExpiresAt: isoDaysFromNow(120),
  },
  {
    id: "ast-003",
    name: "U Aung Kyaw",
    publicSlug: "u-aung-kyaw",
    verified: true,
    specialties: ["remedies", "health", "family"],
    experienceYears: 22,
    languages: ["my"],
    rating: 4.7,
    reviewCount: 301,
    sessionPriceMmk: 50000,
    badges: ["featured", "boosted"],
    status: "approved",
    registrationExpiresAt: isoDaysFromNow(90),
  },
  {
    id: "ast-004",
    name: "Ma Thandar Oo",
    publicSlug: "ma-thandar-oo",
    verified: true,
    specialties: ["love", "career"],
    experienceYears: 8,
    languages: ["my", "en", "zh"],
    rating: 4.6,
    reviewCount: 89,
    sessionPriceMmk: 32000,
    badges: [],
    status: "approved",
    registrationExpiresAt: isoDaysFromNow(60),
  },
  {
    id: "ast-005",
    name: "Saya Win Naing",
    publicSlug: "saya-win-naing",
    verified: true,
    specialties: ["education", "career", "health"],
    experienceYears: 15,
    languages: ["my", "en"],
    rating: 4.5,
    reviewCount: 128,
    sessionPriceMmk: 40000,
    badges: [],
    status: "approved",
    registrationExpiresAt: isoDaysFromNow(30),
  },
  {
    id: "ast-006",
    name: "Daw Aye Aye Moe",
    publicSlug: "daw-aye-aye-moe",
    verified: true,
    specialties: ["love", "remedies"],
    experienceYears: 10,
    languages: ["my", "zh"],
    rating: 4.8,
    reviewCount: 97,
    sessionPriceMmk: 35000,
    badges: ["boosted"],
    status: "approved",
    registrationExpiresAt: isoDaysFromNow(45),
  },
  /** Expired registration — must NOT appear in directory. */
  {
    id: "ast-expired",
    name: "Saya Expired",
    publicSlug: "saya-expired",
    verified: true,
    specialties: ["love"],
    experienceYears: 5,
    languages: ["my"],
    rating: 4.0,
    reviewCount: 10,
    sessionPriceMmk: 25000,
    badges: [],
    status: "approved",
    registrationExpiresAt: isoDaysAgo(3),
  },
  /** Pending — must NOT appear. */
  {
    id: "ast-pending",
    name: "Saya Pending Dir",
    publicSlug: null,
    verified: false,
    specialties: ["career"],
    experienceYears: 3,
    languages: ["my"],
    rating: 0,
    reviewCount: 0,
    sessionPriceMmk: 20000,
    badges: [],
    status: "pending",
    registrationExpiresAt: isoDaysFromNow(365),
  },
];

/**
 * Legacy export — prefer listMarketplaceAstrologers() which applies
 * status + registration_expires_at filter and strips payout leaks.
 */
export const APPROVED_ASTROLOGERS: readonly MarketplaceAstrologer[] =
  listMarketplaceAstrologers();

/** Public directory: status=approved AND registration_expires_at > now. */
export function listMarketplaceAstrologers(
  now: Date = new Date(),
): MarketplaceAstrologer[] {
  const nowMs = now.getTime();
  const rows = MARKETPLACE_STORE.filter(
    (a) =>
      a.status === "approved" &&
      Date.parse(a.registrationExpiresAt) > nowMs,
  ).map((row) => {
    const {
      payout_method: _m,
      payout_account_name: _n,
      payout_account_number: _num,
      payout_qr_url: _q,
      payout_verified: _v,
      ...publicRow
    } = row;
    void _m;
    void _n;
    void _num;
    void _q;
    void _v;
    return publicRow;
  });
  assertNoPayoutLeak(rows);
  return rows;
}

/** Every assigned public slug, including non-listable rows. */
export function listReservedPublicSlugs(): string[] {
  return MARKETPLACE_STORE.map((row) => row.publicSlug).filter(
    (slug): slug is string => Boolean(slug),
  );
}

/** Directory-eligible row by public slug, or null. */
export function findMarketplaceAstrologerBySlug(
  publicSlug: string,
  now: Date = new Date(),
): MarketplaceAstrologer | null {
  const slug = publicSlug.trim().toLowerCase();
  if (!slug) return null;
  return (
    listMarketplaceAstrologers(now).find((row) => row.publicSlug === slug) ??
    null
  );
}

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

/**
 * Investor revenue aggregate for registration fees — totals only.
 * Must never include payout account details.
 */
export function investorRegistrationRevenueAggregate(): {
  stream: "astrologer_registration";
  grossMmk: number;
  note: string;
} {
  const payload = {
    stream: "astrologer_registration" as const,
    grossMmk: 0,
    note: "Aggregate only — no astrologer payout rails or PII",
  };
  assertNoPayoutLeak(payload);
  return payload;
}
