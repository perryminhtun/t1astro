import assert from "node:assert/strict";
import { test } from "node:test";

import type { AstrologerRegistrationDraft } from "./types.ts";
import {
  getRegistrationStep1Errors,
  parseExperienceYears,
} from "./registrationStep1.ts";

function baseDraft(
  patch: Partial<AstrologerRegistrationDraft> = {},
): AstrologerRegistrationDraft {
  return {
    displayName: "Saya Min",
    phoneE164: "+959791112802",
    email: "",
    cityRegion: "Yangon",
    avatarUrl: "",
    bio: "မြန်မာရိုးရာ ဗေဒင်နှင့် KP အခြေခံ ဟောစာ",
    specialties: ["kp"],
    languages: ["my"],
    experienceYears: 5,
    proofNotes: "",
    consultationFeeMmk: 30000,
    capacityLimit: 10,
    registrationPaymentMethod: "kbzpay",
    payoutMethod: "kbzpay",
    payoutAccountName: "",
    payoutAccountNumber: "",
    payoutQrUrl: "",
    acceptedTermsAndCommission: false,
    paymentTransactionId: "",
    paymentSlipMime: "",
    paymentSlipBase64: "",
    ...patch,
  };
}

test("empty experience years is missing", () => {
  assert.deepEqual(parseExperienceYears(""), { ok: false, reason: "missing" });
  assert.deepEqual(parseExperienceYears("  "), { ok: false, reason: "missing" });
});

test("experience years accepts 0 through 80", () => {
  assert.deepEqual(parseExperienceYears("0"), { ok: true, years: 0 });
  assert.deepEqual(parseExperienceYears("12"), { ok: true, years: 12 });
  assert.deepEqual(parseExperienceYears("80"), { ok: true, years: 80 });
});

test("experience years rejects non-integers and out of range", () => {
  assert.deepEqual(parseExperienceYears("1.5"), { ok: false, reason: "invalid" });
  assert.deepEqual(parseExperienceYears("abc"), { ok: false, reason: "invalid" });
  assert.deepEqual(parseExperienceYears("81"), { ok: false, reason: "invalid" });
  assert.deepEqual(parseExperienceYears("-1"), { ok: false, reason: "invalid" });
});

test("step 1 reports missing display name, phone, city, and experience", () => {
  const errors = getRegistrationStep1Errors(
    baseDraft({
      displayName: "  ",
      phoneE164: "",
      cityRegion: "",
    }),
    "",
  );
  assert.equal(errors.displayName, "display_name_required");
  assert.equal(errors.phone, "phone_required");
  assert.equal(errors.cityRegion, "city_required");
  assert.equal(errors.experienceYears, "experience_required");
});

test("step 1 reports an invalid phone", () => {
  const errors = getRegistrationStep1Errors(
    baseDraft({ phoneE164: "123" }),
    "4",
  );
  assert.equal(errors.phone, "phone_invalid");
});

test("optional profile photo is not required to continue", () => {
  const errors = getRegistrationStep1Errors(baseDraft({ avatarUrl: "" }), "5");
  assert.deepEqual(errors, {});
});
