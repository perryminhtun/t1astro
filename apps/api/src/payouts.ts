/**
 * Weekly Monday batch payouts.
 * Creates payout_pending batches for the previous Monday–Sunday week.
 * Never marks a batch paid automatically.
 * Subscription and registration fees never enter a payout batch.
 */

import {
  completedAtInWeek,
  isMondayInYangon,
  isPayoutBatchStatus,
  platformFeeRevenueMmk,
  previousPayoutWeek,
  splitConsultationFee,
  type PayoutWeek,
} from "@t1astro/shared";

import type {
  AstrologerPayoutProfile,
  ConsultationBookingRecord,
  PaymentStore,
  PayoutBatchRecord,
} from "./paymentStore.js";

export type ApiError = { status: number; body: { error: string } };

function fail(status: number, error: string): ApiError {
  return { status, body: { error } };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isEligibleCompletedBooking(
  booking: ConsultationBookingRecord,
  week: PayoutWeek,
): boolean {
  return (
    booking.status === "completed" &&
    booking.payoutBatchId == null &&
    completedAtInWeek(booking.completedAt, week)
  );
}

export async function resolveAstrologerPayout(
  store: PaymentStore,
  astrologerId: string,
): Promise<AstrologerPayoutProfile | null> {
  const seeded = await store.findAstrologerPayout(astrologerId);
  if (seeded) return seeded;
  const registration = await store.findRegistrationByUser(astrologerId);
  if (!registration) return null;
  return {
    astrologerId,
    displayName: registration.displayName,
    payoutMethod: registration.payoutMethod,
    payoutAccountName: registration.payoutAccountName,
    payoutAccountNumber: registration.payoutAccountNumber,
  };
}

async function publicBatch(store: PaymentStore, row: PayoutBatchRecord) {
  const payout = await resolveAstrologerPayout(store, row.astrologerId);
  return {
    id: row.id,
    weekStartDate: row.weekStartDate,
    weekEndDate: row.weekEndDate,
    astrologerId: row.astrologerId,
    displayName: payout?.displayName ?? row.astrologerId,
    totalGrossMmk: row.totalGrossMmk,
    commission10pctMmk: row.commission10pctMmk,
    netPayout90pctMmk: row.netPayout90pctMmk,
    status: row.status,
    transferRef: row.transferRef,
    paidAt: row.paidAt,
    paidByAdminId: row.paidByAdminId,
    payoutMethod: payout?.payoutMethod ?? null,
    payoutAccountName: payout?.payoutAccountName ?? null,
    payoutAccountNumber: payout?.payoutAccountNumber ?? null,
    createdAt: row.createdAt,
  };
}

export async function summarizeAccounting(store: PaymentStore) {
  const bookings = await store.listConsultationBookings();
  const subscriptions = await store.listSubscriptions();
  const registrations = await store.listRegistrations();

  let consultationGrossMmk = 0;
  let t1AstroRevenueMmk = 0;
  let astrologerPayableMmk = 0;

  for (const booking of bookings) {
    if (booking.status !== "completed") continue;
    const split = splitConsultationFee(booking.feeMmk);
    consultationGrossMmk += split.grossMmk;
    t1AstroRevenueMmk += split.t1AstroRevenueMmk;
    astrologerPayableMmk += split.astrologerPayableMmk;
  }

  for (const sub of subscriptions) {
    if (sub.status !== "verified") continue;
    const fee = platformFeeRevenueMmk(sub.amountMmk);
    t1AstroRevenueMmk += fee.t1AstroRevenueMmk;
  }

  for (const reg of registrations) {
    if (
      reg.status !== "approved" &&
      reg.status !== "suspended" &&
      reg.status !== "archived" &&
      reg.status !== "deleted" &&
      reg.paymentStatus !== "verified"
    ) {
      continue;
    }
    const fee = platformFeeRevenueMmk(reg.registrationFeeMmk);
    t1AstroRevenueMmk += fee.t1AstroRevenueMmk;
  }

  return {
    consultationGrossMmk,
    t1AstroRevenueMmk,
    astrologerPayableMmk,
    subscriptionAndRegistrationAreFullRevenue: true,
  };
}

export async function createWeeklyPayoutBatches(
  store: PaymentStore,
  now: Date = new Date(),
) {
  const week = previousPayoutWeek(now);
  const bookings = await store.listConsultationBookings();
  const existing = await store.listPayoutBatches();
  const eligible = bookings.filter((row) =>
    isEligibleCompletedBooking(row, week),
  );

  const byAstrologer = new Map<string, ConsultationBookingRecord[]>();
  for (const booking of eligible) {
    const list = byAstrologer.get(booking.astrologerId) ?? [];
    list.push(booking);
    byAstrologer.set(booking.astrologerId, list);
  }

  const created: PayoutBatchRecord[] = [];
  for (const [astrologerId, rows] of byAstrologer) {
    const already = existing.find(
      (batch) =>
        batch.astrologerId === astrologerId &&
        batch.weekStartDate === week.weekStartDate,
    );
    if (already) continue;

    let totalGrossMmk = 0;
    let commission10pctMmk = 0;
    let netPayout90pctMmk = 0;
    for (const booking of rows) {
      const split = splitConsultationFee(booking.feeMmk);
      totalGrossMmk += split.grossMmk;
      commission10pctMmk += split.commission10pctMmk;
      netPayout90pctMmk += split.netPayout90pctMmk;
    }

    const batch: PayoutBatchRecord = {
      id: `po-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      weekStartDate: week.weekStartDate,
      weekEndDate: week.weekEndDate,
      astrologerId,
      totalGrossMmk,
      commission10pctMmk,
      netPayout90pctMmk,
      status: "payout_pending",
      transferRef: null,
      paidAt: null,
      paidByAdminId: null,
      createdAt: now.toISOString(),
    };
    await store.addPayoutBatch(batch);
    for (const booking of rows) {
      await store.updateConsultationBooking(booking.id, {
        payoutBatchId: batch.id,
        payoutStatus: "payout_pending",
      });
    }
    created.push(batch);
  }

  return {
    week,
    createdCount: created.length,
    batches: created,
  };
}

export async function runMondayPayoutJob(
  store: PaymentStore,
  now: Date = new Date(),
) {
  if (!isMondayInYangon(now)) {
    return { ran: false, reason: "not_monday_asia_yangon" as const };
  }
  const result = await createWeeklyPayoutBatches(store, now);
  return { ran: true, ...result };
}

export async function listAdminPayoutQueue(
  store: PaymentStore,
  query: Record<string, unknown>,
  now: Date = new Date(),
) {
  const week = previousPayoutWeek(now);
  const q = asString(query.q).toLowerCase();
  const method = asString(query.method).toLowerCase();
  const statusRaw = asString(query.status) || "payout_pending";
  const status = isPayoutBatchStatus(statusRaw) ? statusRaw : "payout_pending";

  const rows = (await store.listPayoutBatches()).filter(
    (row) =>
      row.weekStartDate === week.weekStartDate &&
      row.weekEndDate === week.weekEndDate &&
      row.status === status,
  );
  const batches = [];
  for (const row of rows) {
    const item = await publicBatch(store, row);
    if (q) {
      const hay = `${item.displayName} ${item.astrologerId}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }
    if (method && item.payoutMethod !== method) continue;
    batches.push(item);
  }

  return {
    status: 200,
    body: {
      weekStartDate: week.weekStartDate,
      weekEndDate: week.weekEndDate,
      cutoff: "Sunday 23:59 Asia/Yangon",
      batches,
    },
  };
}

export async function markPayoutBatchPaid(
  store: PaymentStore,
  id: string,
  body: Record<string, unknown>,
  adminId: string,
) {
  const transferRef = asString(body.transferRef ?? body.transfer_ref);
  if (!transferRef) return fail(400, "transfer_ref_required");
  if (!adminId) return fail(400, "admin_id_required");

  const current = await store.findPayoutBatch(id);
  if (!current) return fail(404, "not_found");
  if (current.status !== "payout_pending") return fail(409, "not_pending");

  const paidAt = new Date().toISOString();
  const next = await store.updatePayoutBatch(id, {
    status: "paid_out",
    transferRef,
    paidAt,
    paidByAdminId: adminId,
  });
  if (!next) return fail(404, "not_found");

  const bookings = await store.listConsultationBookings();
  for (const booking of bookings) {
    if (booking.payoutBatchId === id) {
      await store.updateConsultationBooking(booking.id, {
        payoutBatchId: id,
        payoutStatus: "paid_out",
      });
    }
  }

  return { status: 200, body: await publicBatch(store, next) };
}

export async function getAstrologerPayoutView(
  store: PaymentStore,
  astrologerId: string,
  now: Date = new Date(),
) {
  if (!astrologerId) return fail(400, "astrologer_id_required");
  const week = previousPayoutWeek(now);
  const batches = (await store.listPayoutBatches()).filter(
    (row) => row.astrologerId === astrologerId,
  );
  const pending = batches.find(
    (row) =>
      row.status === "payout_pending" &&
      row.weekStartDate === week.weekStartDate,
  );
  const history = [];
  for (const row of batches.filter((item) => item.status === "paid_out")) {
    history.push(await publicBatch(store, row));
  }
  history.sort((a, b) => b.weekStartDate.localeCompare(a.weekStartDate));

  let estimatedNetMmk = pending?.netPayout90pctMmk ?? 0;
  if (!pending) {
    const bookings = (await store.listConsultationBookings()).filter(
      (row) =>
        row.astrologerId === astrologerId &&
        isEligibleCompletedBooking(row, week),
    );
    estimatedNetMmk = bookings.reduce(
      (sum, row) => sum + splitConsultationFee(row.feeMmk).netPayout90pctMmk,
      0,
    );
  }

  return {
    status: 200,
    body: {
      weekStartDate: week.weekStartDate,
      weekEndDate: week.weekEndDate,
      cutoff: "Sunday 23:59 Asia/Yangon",
      upcomingMonday: pending
        ? await publicBatch(store, pending)
        : estimatedNetMmk > 0
          ? {
              status: "payout_pending" as const,
              weekStartDate: week.weekStartDate,
              weekEndDate: week.weekEndDate,
              netPayout90pctMmk: estimatedNetMmk,
              estimated: true,
            }
          : null,
      history,
    },
  };
}
