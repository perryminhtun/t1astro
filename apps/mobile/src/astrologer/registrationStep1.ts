import { isValidMyanmarMobile } from "../auth/phoneNormalize";
import type { AstrologerRegistrationDraft } from "./types";
import { ASTROLOGER_LANGS, ASTROLOGER_SPECIALTIES } from "./types";

export type Step1Field =
  | "displayName"
  | "phone"
  | "cityRegion"
  | "experienceYears"
  | "specialties"
  | "languages"
  | "bio";

export type Step1FieldErrorCode =
  | "display_name_required"
  | "phone_required"
  | "phone_invalid"
  | "city_required"
  | "experience_required"
  | "experience_invalid"
  | "specialties_required"
  | "languages_required"
  | "bio_required";

export type Step1FieldErrors = Partial<Record<Step1Field, Step1FieldErrorCode>>;

export function parseExperienceYears(
  raw: string,
): { ok: true; years: number } | { ok: false; reason: "missing" | "invalid" } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, reason: "missing" };
  if (!/^\d+$/.test(trimmed)) return { ok: false, reason: "invalid" };
  const years = Number.parseInt(trimmed, 10);
  if (!Number.isInteger(years) || years < 0 || years > 80) {
    return { ok: false, reason: "invalid" };
  }
  return { ok: true, years };
}

export function getRegistrationStep1Errors(
  draft: AstrologerRegistrationDraft,
  experienceYearsInput: string,
): Step1FieldErrors {
  const errors: Step1FieldErrors = {};

  if (!draft.displayName.trim()) {
    errors.displayName = "display_name_required";
  }

  if (!draft.phoneE164.trim()) {
    errors.phone = "phone_required";
  } else if (!isValidMyanmarMobile(draft.phoneE164)) {
    errors.phone = "phone_invalid";
  }

  if (!draft.cityRegion.trim()) {
    errors.cityRegion = "city_required";
  }

  const experience = parseExperienceYears(experienceYearsInput);
  if (!experience.ok) {
    errors.experienceYears =
      experience.reason === "missing"
        ? "experience_required"
        : "experience_invalid";
  }

  if (draft.specialties.length === 0) {
    errors.specialties = "specialties_required";
  } else {
    for (const specialty of draft.specialties) {
      if (!(ASTROLOGER_SPECIALTIES as readonly string[]).includes(specialty)) {
        errors.specialties = "specialties_required";
        break;
      }
    }
  }

  if (draft.languages.length === 0) {
    errors.languages = "languages_required";
  } else {
    for (const lang of draft.languages) {
      if (!(ASTROLOGER_LANGS as readonly string[]).includes(lang)) {
        errors.languages = "languages_required";
        break;
      }
    }
  }

  if (!draft.bio.trim() || draft.bio.trim().length < 20) {
    errors.bio = "bio_required";
  }

  return errors;
}

export function hasStep1Errors(errors: Step1FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
