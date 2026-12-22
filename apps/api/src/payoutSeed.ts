/**
 * Local demo seed for weekly payouts. Development only.
 * Never used in production. Never connects to the POS database.
 */

import {
  previousPayoutWeek,
  yangonLocalToUtcMs,
} from "@t1astro/shared";

import type { PaymentStore } from "./paymentStore.js";

function midWeekIso(weekStartDate: string): string {
  const [year, month, day] = weekStartDate.split("-").map(Number);
  const wednesday = new Date(Date.UTC(year!, month! - 1, day! + 2));
  return new Date(
    yangonLocalToUtcMs(
      wednesday.getUTCFullYear(),
      wednesday.getUTCMonth() + 1,
      wednesday.getUTCDate(),
      12,
      0,
      0,
    ),
  ).toISOString();
}

export async function seedWeeklyPayoutDemo(
  store: PaymentStore,
  now: Date = new Date(),
) {
  const existing = await store.listConsultationBookings();
  if (existing.length > 0) return { seeded: false };

  const week = previousPayoutWeek(now);
  const completedAt = midWeekIso(week.weekStartDate);
  const outsideAt = new Date(week.startMs - 60 * 60 * 1000).toISOString();

  await store.upsertAstrologerPayout({
    astrologerId: "dev-ast-ok",
    displayName: "Saya Approved",
    payoutMethod: "kbzpay",
    payoutAccountName: "Saya Approved",
    payoutAccountNumber: "09111222333",
  });
  await store.upsertAstrologerPayout({
    astrologerId: "demo-ast-wave",
    displayName: "Saya Wave",
    payoutMethod: "wavepay",
    payoutAccountName: "Saya Wave",
    payoutAccountNumber: "09444555666",
  });

  await store.addConsultationBooking({
    id: "bk-demo-ok-1",
    astrologerId: "dev-ast-ok",
    clientUserId: "dev-user-ready",
    clientName: "Hla Hla",
    feeMmk: 45000,
    status: "completed",
    paymentTransactionId: "TXN-BK-OK-1",
    completedAt,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: completedAt,
  });
  await store.addConsultationBooking({
    id: "bk-demo-ok-2",
    astrologerId: "dev-ast-ok",
    clientUserId: "dev-user-ready",
    clientName: "Ko Min",
    feeMmk: 45000,
    status: "completed",
    paymentTransactionId: "TXN-BK-OK-2",
    completedAt,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: completedAt,
  });
  await store.addConsultationBooking({
    id: "bk-demo-wave-1",
    astrologerId: "demo-ast-wave",
    clientUserId: "dev-user-ready",
    clientName: "Su Su",
    feeMmk: 30000,
    status: "completed",
    paymentTransactionId: "TXN-BK-WAVE-1",
    completedAt,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: completedAt,
  });
  await store.addConsultationBooking({
    id: "bk-demo-pending",
    astrologerId: "dev-ast-ok",
    clientUserId: "dev-user-ready",
    clientName: "Pending Client",
    feeMmk: 45000,
    status: "pending_verification",
    paymentTransactionId: "TXN-BK-PEND",
    completedAt: null,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: completedAt,
  });
  await store.addConsultationBooking({
    id: "bk-demo-confirmed",
    astrologerId: "dev-ast-ok",
    clientUserId: "dev-user-ready",
    clientName: "Confirmed Client",
    feeMmk: 45000,
    status: "confirmed",
    paymentTransactionId: "TXN-BK-CONF",
    completedAt: null,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: completedAt,
  });
  await store.addConsultationBooking({
    id: "bk-demo-outside",
    astrologerId: "dev-ast-ok",
    clientUserId: "dev-user-ready",
    clientName: "Earlier Week",
    feeMmk: 45000,
    status: "completed",
    paymentTransactionId: "TXN-BK-OLD",
    completedAt: outsideAt,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: outsideAt,
  });

  return { seeded: true, weekStartDate: week.weekStartDate };
}
