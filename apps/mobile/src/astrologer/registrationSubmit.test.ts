import assert from "node:assert/strict";
import { test } from "node:test";

import { astrologerStrings } from "../i18n/astrologerStrings.ts";
import { validateRegistrationStep } from "../services/astrologerService.ts";
import type { AstrologerRegistrationDraft } from "./types.ts";
import {
  isAlreadySubmittedCode,
  messageForRegistrationError,
  registrationErrorCode,
} from "./registrationSubmit.ts";

const TINY_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function filledDraft(
  patch: Partial<AstrologerRegistrationDraft> = {},
): AstrologerRegistrationDraft {
  return {
    displayName: "Saya Test",
    phoneE164: "+959700000002",
    email: "saya.new@example.com",
    cityRegion: "Yangon",
    avatarUrl: "",
    bio: "Experienced Myanmar astrologer with remedies practice.",
    specialties: ["kp"],
    languages: ["my"],
    experienceYears: 5,
    proofNotes: "",
    consultationFeeMmk: 30000,
    capacityLimit: 10,
    registrationPaymentMethod: "kbzpay",
    payoutMethod: "kbzpay",
    payoutAccountName: "T1 Astro",
    payoutAccountNumber: "09972992487",
    payoutQrUrl: "",
    acceptedTermsAndCommission: true,
    paymentTransactionId: "0987654433123",
    paymentSlipMime: "image/jpeg",
    paymentSlipBase64: TINY_PNG,
    ...patch,
  };
}

test("screenshot step 3 values pass client validation", () => {
  assert.deepEqual(validateRegistrationStep(3, filledDraft()), { ok: true });
});

test("step 3 validation names the missing field", () => {
  assert.deepEqual(
    validateRegistrationStep(3, filledDraft({ paymentTransactionId: "" })),
    { ok: false, message: "transaction_id_required" },
  );
  assert.deepEqual(
    validateRegistrationStep(
      3,
      filledDraft({ paymentSlipBase64: "", paymentSlipMime: "" }),
    ),
    { ok: false, message: "payment_slip_required" },
  );
  assert.deepEqual(
    validateRegistrationStep(
      3,
      filledDraft({ acceptedTermsAndCommission: false }),
    ),
    { ok: false, message: "terms_required" },
  );
});

test("API and validation codes map to specific copy", () => {
  const my = astrologerStrings.my;
  assert.equal(
    registrationErrorCode(new Error("VALIDATION:terms_required")),
    "terms_required",
  );
  assert.equal(registrationErrorCode(new Error("already_pending")), "already_pending");
  assert.equal(isAlreadySubmittedCode("already_pending"), true);
  assert.equal(
    messageForRegistrationError("transaction_id_required", my),
    "Transaction ID ထည့်ပါ။",
  );
  assert.equal(
    messageForRegistrationError("payment_slip_required", my),
    "ငွေပေးချေမှု slip ပုံ တင်ပါ။",
  );
  assert.equal(
    messageForRegistrationError("terms_required", my),
    my.errorTermsRequired,
  );
  assert.notEqual(
    messageForRegistrationError("already_pending", my),
    my.loadError,
  );
});
