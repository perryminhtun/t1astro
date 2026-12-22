/**
 * Enforce: payout fields NEVER appear in public marketplace or investor APIs.
 * Mock filters strip known private keys before any public/investor projection.
 */

import {
  PRIVATE_PAYOUT_KEYS,
  type AstrologerOwnProfile,
} from "./types";

const PRIVATE_SET = new Set<string>(PRIVATE_PAYOUT_KEYS);

/** Deep-ish strip of payout keys from a plain object (mock API guard). */
export function stripPrivatePayoutFields<T extends Record<string, unknown>>(
  row: T,
): Omit<T, (typeof PRIVATE_PAYOUT_KEYS)[number]> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (PRIVATE_SET.has(key)) continue;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      out[key] = stripPrivatePayoutFields(value as Record<string, unknown>);
    } else {
      out[key] = value;
    }
  }
  return out as Omit<T, (typeof PRIVATE_PAYOUT_KEYS)[number]>;
}

/** Own-profile → marketplace-safe projection (no payout blob). */
export function toPublicAstrologerCard(profile: AstrologerOwnProfile): {
  id: string;
  name: string;
  publicSlug: string | null;
  bio: string;
  specialties: string[];
  languages: string[];
  experienceYears: number;
  consultationFeeMmk: number;
  status: "approved";
  registrationExpiresAt: string | null;
} {
  return {
    id: profile.userId,
    name: profile.displayName,
    publicSlug: profile.publicSlug,
    bio: profile.bio,
    specialties: [...profile.specialties],
    languages: [...profile.languages],
    experienceYears: profile.experienceYears,
    consultationFeeMmk: profile.consultationFeeMmk,
    status: "approved",
    registrationExpiresAt: profile.registrationExpiresAt,
  };
}

/** Investor aggregates may see registration revenue totals — never payout rails. */
export function assertNoPayoutLeak(payload: unknown): void {
  if (!payload || typeof payload !== "object") return;
  const walk = (node: unknown): void => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (PRIVATE_SET.has(key)) {
        throw new Error(`PAYOUT_LEAK:${key}`);
      }
      walk(value);
    }
  };
  walk(payload);
}
