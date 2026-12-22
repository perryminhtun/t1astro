/**
 * Phase 1 calculator helpers. Age uses Western completed years in Asia/Yangon.
 * Lucky color/number come from lucky.v1 (sign-off still pending).
 */

import {
  calculatePhase1,
  isValidDob as engineIsValidDob,
  validateDob,
  weekdayIndexFromDob as engineWeekdayIndexFromDob,
  westernCompletedAge as engineWesternCompletedAge,
  yangonDateParts,
  type DobInvalidReason,
  type DobParts,
  type Phase1MathResult,
} from "@t1astro/astro-engine";

export type DobInput = DobParts;

export type Phase1CalcResult = {
  age: number;
  /** 0 = Sunday … 6 = Saturday. */
  weekdayIndex: number;
  weekdayName: string;
  luckyColorName: string;
  luckyColorAlt: string | null;
  luckyColorHex: string;
  luckyNumber: number;
  periodKey: string;
  rulesVersion: string;
  signOffRequired: boolean;
};

export type DobCheck =
  | { ok: true; dob: DobInput }
  | { ok: false; reason: DobInvalidReason };

export function isValidDob(dob: DobInput): boolean {
  return engineIsValidDob(dob);
}

export function checkDob(dob: DobInput): DobCheck {
  return validateDob(dob);
}

/** Western completed years as of the Asia/Yangon calendar date. */
export function westernCompletedAge(dob: DobInput, today = new Date()): number {
  return engineWesternCompletedAge(dob, yangonDateParts(today));
}

export function weekdayIndexFromDob(dob: DobInput): number {
  return engineWeekdayIndexFromDob(dob);
}

export function calculatePhase1Stub(
  dob: DobInput,
  lang: "my" | "en" | "zh" = "my",
): Phase1CalcResult | null {
  const result: Phase1MathResult | null = calculatePhase1(dob, { lang });
  if (!result) return null;
  return {
    age: result.age,
    weekdayIndex: result.weekdayIndex,
    weekdayName: result.weekdayName,
    luckyColorName: result.luckyColorName,
    luckyColorAlt: result.luckyColorAlt,
    luckyColorHex: result.luckyColorHex,
    luckyNumber: result.luckyNumber,
    periodKey: result.periodKey,
    rulesVersion: result.rulesVersion,
    signOffRequired: result.signOffRequired,
  };
}
