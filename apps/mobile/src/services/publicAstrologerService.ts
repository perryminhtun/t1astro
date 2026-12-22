/**
 * Public astrologer profile lookup by unique public_slug.
 * Only approved, listable directory rows (and the approved dashboard fixture)
 * resolve. Pending / unapproved slugs return null.
 */

import { MOCK_ASTROLOGER_USER_ID, buildDashboardBundle } from "@/astrologer/fixtures";
import { canShowAstrologerQr, isPublicSlug } from "@/astrologer/publicSlug";
import { findMarketplaceAstrologerBySlug } from "@/marketplace/fixtures";

import { getApprovedPublicSlug } from "./astrologerService";

export type PublicAstrologerProfile = {
  id: string;
  publicSlug: string;
  displayName: string;
  verified: boolean;
  specialties: string[];
  languages: Array<"my" | "en" | "zh">;
  experienceYears: number;
  sessionPriceMmk: number;
  rating: number;
  reviewCount: number;
  bio: string | null;
  cityRegion: string | null;
};

export function getPublicAstrologerBySlug(
  publicSlug: string,
): PublicAstrologerProfile | null {
  const slug = publicSlug.trim().toLowerCase();
  if (!isPublicSlug(slug)) return null;

  const listed = findMarketplaceAstrologerBySlug(slug);
  if (listed && listed.status === "approved" && listed.publicSlug) {
    return {
      id: listed.id,
      publicSlug: listed.publicSlug,
      displayName: listed.name,
      verified: listed.verified,
      specialties: listed.specialties,
      languages: listed.languages,
      experienceYears: listed.experienceYears,
      sessionPriceMmk: listed.sessionPriceMmk,
      rating: listed.rating,
      reviewCount: listed.reviewCount,
      bio: null,
      cityRegion: null,
    };
  }

  const approvedSlug = getApprovedPublicSlug(MOCK_ASTROLOGER_USER_ID);
  if (approvedSlug === slug && canShowAstrologerQr("approved", approvedSlug)) {
    const bundle = buildDashboardBundle(MOCK_ASTROLOGER_USER_ID);
    if (!bundle) return null;
    const p = bundle.profile;
    return {
      id: p.userId,
      publicSlug: approvedSlug,
      displayName: p.displayName,
      verified: p.verificationLabel === "verified",
      specialties: [...p.specialties],
      languages: p.languages,
      experienceYears: p.experienceYears,
      sessionPriceMmk: p.consultationFeeMmk,
      rating: 4.9,
      reviewCount: 12,
      bio: p.bio,
      cityRegion: p.cityRegion,
    };
  }

  return null;
}
