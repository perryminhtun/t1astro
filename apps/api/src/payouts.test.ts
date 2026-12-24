import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { yangonLocalToUtcMs } from "@t1astro/shared";

import {
  completeConsultationBooking,
  confirmConsultationBooking,
  submitConsultationBooking,
} from "./bookings.js";
import { createPaymentStore } from "./paymentStore.js";
import {
  reviewAstrologerRegistration,
  reviewSubscription,
  submitAstrologerRegistration,
  submitSubscription,
} from "./payments.js";
import {
  createWeeklyPayoutBatches,
  getAstrologerPayoutView,
  listAdminPayoutQueue,
  markPayoutBatchPaid,
  summarizeAccounting,
} from "./payouts.js";

const SLIP = {
  mimeType: "image/png" as const,
  base64:
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
};

const TUESDAY = new Date(yangonLocalToUtcMs(2026, 12, 22, 12, 0, 0));
const IN_WEEK = new Date(yangonLocalToUtcMs(2026, 12, 16, 15, 0, 0)).toISOString();
const SUNDAY_CUTOFF = new Date(
  yangonLocalToUtcMs(2026, 12, 20, 23, 59, 0),
).toISOString();
const AFTER_CUTOFF = new Date(
  yangonLocalToUtcMs(2026, 12, 21, 0, 0, 0),
).toISOString();

async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-payout-"));
  return createPaymentStore(join(dir, "payments.json"));
}

async function completedBooking(
  store: Awaited<ReturnType<typeof tempStore>>,
  astrologerId: string,
  feeMmk: number,
  completedAt: string,
  clientName = "Client",
) {
  const created = await submitConsultationBooking(store, {
    astrologerId,
    clientName,
    feeMmk,
    paymentTransactionId: `TXN-${clientName}`,
  });
  assert.equal(created.status, 201);
  if (created.status !== 201) throw new Error("create failed");
  const id = created.body.id;
  const confirmed = await confirmConsultationBooking(store, id);
  assert.equal(confirmed.status, 200);
  const completed = await completeConsultationBooking(store, id, completedAt);
  assert.equal(completed.status, 200);
  return id;
}

test("completed consultation contributes 10% revenue and 90% payable", async () => {
  const store = await tempStore();
  await completedBooking(store, "ast-1", 45000, IN_WEEK);
  const summary = await summarizeAccounting(store);
  assert.equal(summary.consultationGrossMmk, 45000);
  assert.equal(summary.t1AstroRevenueMmk, 4500);
  assert.equal(summary.astrologerPayableMmk, 40500);
});

test("subscription or registration fee does not enter a payout", async () => {
  const store = await tempStore();
  await store.upsertAstrologerPayout({
    astrologerId: "ast-1",
    displayName: "Saya One",
    payoutMethod: "kbzpay",
    payoutAccountName: "Saya One",
    payoutAccountNumber: "09111111111",
  });
  await completedBooking(store, "ast-1", 45000, IN_WEEK);

  const submittedReg = await submitAstrologerRegistration(store, {
    userId: "ast-reg",
    displayName: "Saya Reg",
    phoneE164: "+959111111111",
    email: "",
    cityRegion: "Yangon",
    bio: "Experienced Myanmar astrologer with remedies practice.",
    specialties: ["love"],
    languages: ["my"],
    experienceYears: 8,
    payoutMethod: "wavepay",
    payoutAccountName: "Saya Reg",
    payoutAccountNumber: "09222222222",
    paymentMethod: "kbzpay",
    paymentTransactionId: "TXN-REG-PAY",
    paymentSlip: SLIP,
    acceptedTermsAndCommission: true,
  });
  assert.equal(submittedReg.status, 201);
  if (submittedReg.status !== 201) return;
  await reviewAstrologerRegistration(store, submittedReg.body.id, "approved");

  const submittedSub = await submitSubscription(store, {
    userId: "user-sub",
    plan: "monthly",
    paymentMethod: "wavepay",
    paymentTransactionId: "TXN-SUB-PAY",
    paymentSlip: SLIP,
  });
  assert.equal(submittedSub.status, 201);
  if (submittedSub.status !== 201) return;
  await reviewSubscription(store, submittedSub.body.id, "verified");

  const created = await createWeeklyPayoutBatches(store, TUESDAY);
  assert.equal(created.createdCount, 1);
  const batch = created.batches[0]!;
  assert.equal(batch.totalGrossMmk, 45000);
  assert.equal(batch.commission10pctMmk, 4500);
  assert.equal(batch.netPayout90pctMmk, 40500);
  assert.equal(batch.status, "payout_pending");

  const summary = await summarizeAccounting(store);
  assert.equal(summary.t1AstroRevenueMmk, 4500 + 10000 + 1000);
  assert.equal(summary.astrologerPayableMmk, 40500);

  const bookings = await store.listConsultationBookings();
  assert.equal(bookings.length, 1);
  const batches = await store.listPayoutBatches();
  assert.equal(batches.length, 1);
  assert.equal(
    batches.some((row) => row.totalGrossMmk === 10000 || row.totalGrossMmk === 1000),
    false,
  );
});

test("only completed bookings in the Monday-Sunday week are eligible", async () => {
  const store = await tempStore();
  await store.upsertAstrologerPayout({
    astrologerId: "ast-1",
    displayName: "Saya One",
    payoutMethod: "mmqr",
    payoutAccountName: "Saya One",
    payoutAccountNumber: "09111111111",
  });
  await completedBooking(store, "ast-1", 20000, SUNDAY_CUTOFF, "Sunday");
  await completedBooking(store, "ast-1", 20000, AFTER_CUTOFF, "Monday");

  const pending = await submitConsultationBooking(store, {
    astrologerId: "ast-1",
    clientName: "Pending",
    feeMmk: 20000,
  });
  assert.equal(pending.status, 201);

  const created = await createWeeklyPayoutBatches(store, TUESDAY);
  assert.equal(created.createdCount, 1);
  assert.equal(created.batches[0]!.totalGrossMmk, 20000);
  assert.equal(created.batches[0]!.status, "payout_pending");
});

test("mark paid requires transfer_ref and records admin fields", async () => {
  const store = await tempStore();
  await store.upsertAstrologerPayout({
    astrologerId: "ast-1",
    displayName: "Saya One",
    payoutMethod: "bank",
    payoutAccountName: "Saya One",
    payoutAccountNumber: "001122",
  });
  const bookingId = await completedBooking(store, "ast-1", 45000, IN_WEEK);
  const created = await createWeeklyPayoutBatches(store, TUESDAY);
  const batchId = created.batches[0]!.id;

  const missing = await markPayoutBatchPaid(store, batchId, {}, "dev-admin");
  assert.equal(missing.status, 400);

  const paid = await markPayoutBatchPaid(
    store,
    batchId,
    { transferRef: "KBZ-TXN-99" },
    "dev-admin",
  );
  assert.equal(paid.status, 200);
  if (paid.status !== 200) return;
  assert.equal(paid.body.status, "paid_out");
  assert.equal(paid.body.transferRef, "KBZ-TXN-99");
  assert.equal(paid.body.paidByAdminId, "dev-admin");
  assert.ok(paid.body.paidAt);

  const booking = await store.findConsultationBooking(bookingId);
  assert.equal(booking?.payoutStatus, "paid_out");
  assert.equal(booking?.payoutBatchId, batchId);

  const queue = await listAdminPayoutQueue(
    store,
    { status: "payout_pending" },
    TUESDAY,
  );
  assert.equal(queue.body.batches.length, 0);

  const view = await getAstrologerPayoutView(store, "ast-1", TUESDAY);
  assert.equal(view.status, 200);
  if (view.status !== 200) return;
  assert.equal(view.body.history[0]?.transferRef, "KBZ-TXN-99");
});

test("creating batches never marks them paid", async () => {
  const store = await tempStore();
  await store.upsertAstrologerPayout({
    astrologerId: "ast-1",
    displayName: "Saya One",
    payoutMethod: "ayapay",
    payoutAccountName: "Saya One",
    payoutAccountNumber: "09333333333",
  });
  await completedBooking(store, "ast-1", 10000, IN_WEEK);
  const created = await createWeeklyPayoutBatches(store, TUESDAY);
  assert.equal(created.batches[0]!.status, "payout_pending");
  assert.equal(created.batches[0]!.paidAt, null);
  assert.equal(created.batches[0]!.transferRef, null);
});
