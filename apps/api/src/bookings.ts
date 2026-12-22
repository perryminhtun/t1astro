/**
 * 1-on-1 consultation bookings.
 * Fee is collected into the T1 Astro account first.
 * Status: pending_verification -> confirmed -> completed.
 */

import { isConsultationBookingStatus } from "@t1astro/shared";

import type {
  ConsultationBookingRecord,
  PaymentStore,
} from "./paymentStore.js";

export type ApiError = { status: number; body: { error: string } };

function fail(status: number, error: string): ApiError {
  return { status, body: { error } };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function publicBooking(row: ConsultationBookingRecord) {
  return {
    id: row.id,
    astrologerId: row.astrologerId,
    clientUserId: row.clientUserId,
    clientName: row.clientName,
    feeMmk: row.feeMmk,
    status: row.status,
    paymentTransactionId: row.paymentTransactionId,
    completedAt: row.completedAt,
    payoutBatchId: row.payoutBatchId,
    payoutStatus: row.payoutStatus,
    createdAt: row.createdAt,
  };
}

export async function submitConsultationBooking(
  store: PaymentStore,
  body: Record<string, unknown>,
) {
  const astrologerId = asString(body.astrologerId);
  const clientUserId = asString(body.clientUserId) || null;
  const clientName = asString(body.clientName);
  const feeMmk = Number(body.feeMmk);
  const paymentTransactionId = asString(body.paymentTransactionId) || null;

  if (!astrologerId) return fail(400, "astrologer_id_required");
  if (!clientName) return fail(400, "client_name_required");
  if (!Number.isFinite(feeMmk) || feeMmk <= 0) return fail(400, "fee_invalid");

  const record: ConsultationBookingRecord = {
    id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    astrologerId,
    clientUserId,
    clientName,
    feeMmk: Math.round(feeMmk),
    status: "pending_verification",
    paymentTransactionId,
    completedAt: null,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: new Date().toISOString(),
  };
  await store.addConsultationBooking(record);
  return { status: 201, body: publicBooking(record) };
}

export async function confirmConsultationBooking(
  store: PaymentStore,
  id: string,
) {
  const current = await store.findConsultationBooking(id);
  if (!current) return fail(404, "not_found");
  if (current.status !== "pending_verification") {
    return fail(409, "not_pending_verification");
  }
  const next = await store.updateConsultationBooking(id, {
    status: "confirmed",
  });
  if (!next) return fail(404, "not_found");
  return { status: 200, body: publicBooking(next) };
}

export async function completeConsultationBooking(
  store: PaymentStore,
  id: string,
  completedAt?: string,
) {
  const current = await store.findConsultationBooking(id);
  if (!current) return fail(404, "not_found");
  if (current.status !== "confirmed") return fail(409, "not_confirmed");
  const stamp = completedAt && !Number.isNaN(Date.parse(completedAt))
    ? completedAt
    : new Date().toISOString();
  const next = await store.updateConsultationBooking(id, {
    status: "completed",
    completedAt: stamp,
  });
  if (!next) return fail(404, "not_found");
  return { status: 200, body: publicBooking(next) };
}

export async function listConsultationBookings(store: PaymentStore) {
  const rows = await store.listConsultationBookings();
  return {
    status: 200,
    body: { bookings: rows.map(publicBooking) },
  };
}

export function bookingStatusOrNull(value: unknown) {
  return isConsultationBookingStatus(value) ? value : null;
}
