import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { T1_ASTRO_RECEIVING_WALLET } from "@t1astro/shared";

import { createPaymentStore } from "./paymentStore.js";
import {
  getUserSubscription,
  reviewAstrologerRegistration,
  submitAstrologerRegistration,
  submitSubscription,
} from "./payments.js";

const SLIP = {
  mimeType: "image/png" as const,
  base64:
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
};

async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-pay-"));
  return createPaymentStore(join(dir, "payments.json"));
}

function registrationBody(userId: string) {
  return {
    userId,
    displayName: "Saya Test",
    phoneE164: "+959111111111",
    email: "",
    cityRegion: "Yangon",
    bio: "Experienced Myanmar astrologer with remedies practice.",
    specialties: ["love", "career"],
    languages: ["my", "en"],
    experienceYears: 8,
    payoutMethod: "kbzpay",
    payoutAccountName: "Saya Test",
    payoutAccountNumber: "09111111111",
    paymentMethod: "kbzpay",
    paymentTransactionId: "TXN-REG-1",
    paymentSlip: SLIP,
    acceptedTermsAndCommission: true,
  };
}

test("registration submit stays pending and uses the temporary wallet", async () => {
  const store = await tempStore();
  const result = await submitAstrologerRegistration(
    store,
    registrationBody("user-1"),
  );
  assert.equal(result.status, 201);
  if (result.status !== 201) return;
  assert.equal(result.body.status, "pending");
  assert.equal(result.body.paymentStatus, "pending_verification");
  assert.equal(result.body.receivingWallet, T1_ASTRO_RECEIVING_WALLET);
  assert.equal(result.body.registrationFeeMmk, 10000);
  assert.equal("payoutAccountNumber" in result.body, false);
});

test("registration is not auto-approved", async () => {
  const store = await tempStore();
  await submitAstrologerRegistration(store, registrationBody("user-2"));
  const row = await store.findRegistrationByUser("user-2");
  assert.equal(row?.status, "pending");
  const approved = await reviewAstrologerRegistration(
    store,
    row!.id,
    "approved",
  );
  assert.equal(approved.status, 200);
  const after = await store.findRegistrationByUser("user-2");
  assert.equal(after?.status, "approved");
});

test("subscription submit stays pending_verification and user is not premium", async () => {
  const store = await tempStore();
  const submitted = await submitSubscription(store, {
    userId: "user-3",
    plan: "monthly",
    paymentMethod: "wavepay",
    paymentTransactionId: "TXN-SUB-1",
    paymentSlip: SLIP,
  });
  assert.equal(submitted.status, 201);
  if (submitted.status !== 201) return;
  assert.equal(submitted.body.status, "pending_verification");
  assert.equal(submitted.body.amountMmk, 1000);
  const status = await getUserSubscription(store, "user-3");
  assert.equal(status.body.premium, false);
  assert.equal(status.body.planBadge, "Free");
  assert.equal(status.body.pendingVerification, true);
});

test("weekly plan is rejected", async () => {
  const store = await tempStore();
  const submitted = await submitSubscription(store, {
    userId: "user-4",
    plan: "weekly",
    paymentMethod: "mmqr",
    paymentTransactionId: "TXN-SUB-2",
    paymentSlip: SLIP,
  });
  assert.equal(submitted.status, 400);
});
