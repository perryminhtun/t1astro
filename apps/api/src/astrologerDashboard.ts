/**
 * Own-scope dashboard and chart client records for an approved astrologer.
 * Payout balances come from the existing payout ledger. Missing values stay null.
 */

import {
  calculatePhase1,
  resolveReading,
  validateDob,
  type ReadingLang,
} from "@t1astro/astro-engine";

import { isActiveAstrologer } from "./payments.js";
import type {
  AstrologerClientRecord,
  AstrologerRegistrationRecord,
  PaymentStore,
} from "./paymentStore.js";
import { getAstrologerPayoutView, resolveAstrologerPayout } from "./payouts.js";
import { splitConsultationFee } from "@t1astro/shared";

export type ApiError = { status: number; body: { error: string } };

function fail(status: number, error: string): ApiError {
  return { status, body: { error } };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asInt(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim()) return Number(value);
  return Number.NaN;
}

function asCoord(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : Number.NaN;
}

function asLang(value: unknown): ReadingLang {
  return value === "en" || value === "zh" || value === "my" ? value : "my";
}

async function approvedRegistration(
  store: PaymentStore,
  userId: string,
): Promise<AstrologerRegistrationRecord | null> {
  if (!userId) return null;
  const account = await store.findAccountByUser(userId);
  const registration = await store.findRegistrationByUser(userId);
  if (account?.astrologerStatus === "approved") {
    return registration;
  }
  if (registration && isActiveAstrologer(registration)) {
    return registration;
  }
  return null;
}

function publicClient(row: AstrologerClientRecord) {
  return {
    id: row.id,
    displayName: row.displayName,
    birthDay: row.birthDay,
    birthMonth: row.birthMonth,
    birthYear: row.birthYear,
    birthTime: row.birthTime,
    birthCity: row.birthPlace,
    birthPlace: row.birthPlace,
    latitude: row.latitude,
    longitude: row.longitude,
    weekdayIndex: row.weekdayIndex,
    weekdayName: row.weekdayName,
    age: row.age,
    luckyColorName: row.luckyColorName,
    luckyColorHex: row.luckyColorHex,
    luckyNumber: row.luckyNumber,
    readingText: row.readingText,
    notes: row.notes ?? null,
    timezone: row.timezone ?? null,
    chart: row.chart ?? null,
    assignedAt: row.createdAt,
    assignmentSource: "user-choice" as const,
    preferredLang: "my" as const,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

async function requireApprovedAstrologer(
  store: PaymentStore,
  userId: string,
): Promise<boolean> {
  if (!userId) return false;
  const account = await store.findAccountByUser(userId);
  if (account?.astrologerStatus === "approved") return true;
  const registration = await approvedRegistration(store, userId);
  return registration != null;
}

export async function listAstrologerClients(
  store: PaymentStore,
  userId: string,
) {
  if (!(await requireApprovedAstrologer(store, userId))) {
    return fail(403, "astrologer_required");
  }

  const rows = await store.listAstrologerClients(userId);
  rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return { status: 200 as const, body: { clients: rows.map(publicClient) } };
}

export async function saveAstrologerClient(
  store: PaymentStore,
  userId: string,
  body: Record<string, unknown>,
) {
  if (!(await requireApprovedAstrologer(store, userId))) {
    return fail(403, "astrologer_required");
  }

  const displayName = asString(body.displayName ?? body.name);
  if (!displayName) return fail(400, "name_required");
  if (displayName.length > 50) return fail(400, "name_too_long");

  const dob = {
    day: asInt(body.birthDay ?? body.birth_day),
    month: asInt(body.birthMonth ?? body.birth_month),
    year: asInt(body.birthYear ?? body.birth_year),
  };
  const valid = validateDob(dob);
  if (!valid.ok) return fail(400, "invalid_dob");

  const birthPlace = asString(body.birthPlace ?? body.birthCity ?? body.birth_place);
  if (!birthPlace) return fail(400, "birth_place_required");

  const latitude = asCoord(body.latitude);
  const longitude = asCoord(body.longitude);
  if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
    return fail(400, "coordinates_invalid");
  }
  if (latitude != null && (latitude < -90 || latitude > 90)) {
    return fail(400, "coordinates_invalid");
  }
  if (longitude != null && (longitude < -180 || longitude > 180)) {
    return fail(400, "coordinates_invalid");
  }

  const lang = asLang(body.lang);
  const math = calculatePhase1(valid.dob, { lang });
  if (!math) return fail(400, "invalid_dob");

  const reading = await resolveReading({
    lang,
    dayOfWeek: math.weekdayIndex,
    age: math.age,
    periodKey: math.periodKey,
    name: displayName,
    luckyColor: math.luckyColorName,
    luckyNumber: math.luckyNumber,
  });

  const now = new Date().toISOString();
  const existingId = asString(body.id);
  const existing = existingId ? await store.findAstrologerClient(existingId) : null;
  if (existing && existing.astrologerId !== userId) {
    return fail(403, "astrologer_required");
  }

  const record: AstrologerClientRecord = {
    id: existing?.id ?? `cli-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    astrologerId: userId,
    displayName,
    birthDay: valid.dob.day,
    birthMonth: valid.dob.month,
    birthYear: valid.dob.year,
    birthTime: asString(body.birthTime ?? body.birth_time) || null,
    birthPlace,
    latitude,
    longitude,
    weekdayIndex: math.weekdayIndex,
    weekdayName: math.weekdayName,
    age: math.age,
    luckyColorName: math.luckyColorName,
    luckyColorHex: math.luckyColorHex,
    luckyNumber: math.luckyNumber,
    readingText: reading.text,
    notes: asString(body.notes) || existing?.notes || null,
    timezone: asString(body.timezone) || existing?.timezone || "Asia/Yangon",
    chart: body.chart ?? existing?.chart ?? null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  await store.upsertAstrologerClient(record);
  return { status: 200 as const, body: { client: publicClient(record) } };
}

export async function getOwnAstrologerDashboard(
  store: PaymentStore,
  userId: string,
) {
  if (!userId) return fail(400, "astrologer_id_required");
  const account = await store.findAccountByUser(userId);
  const registration = await store.findRegistrationByUser(userId);
  const allowed =
    account?.astrologerStatus === "approved" ||
    (registration != null && isActiveAstrologer(registration));
  if (!allowed) return fail(403, "astrologer_required");

  const payout = await resolveAstrologerPayout(store, userId);
  const payoutView = await getAstrologerPayoutView(store, userId);
  const clients = await store.listAstrologerClients(userId);
  clients.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const bookings = (await store.listConsultationBookings()).filter(
    (row) => row.astrologerId === userId,
  );

  const payoutBody =
    payoutView.status === 200
      ? (payoutView.body as {
          upcomingMonday: unknown;
          history: unknown[];
        })
      : { upcomingMonday: null, history: [] };

  return {
    status: 200 as const,
    body: {
      profile: {
        userId,
        displayName:
          registration?.displayName ?? account?.displayName ?? payout?.displayName ?? "",
        publicSlug: registration?.publicSlug ?? null,
        phoneE164: registration?.phoneE164 ?? account?.phoneE164 ?? null,
        email: registration?.email ?? account?.email ?? null,
        cityRegion: registration?.cityRegion ?? null,
        bio: registration?.bio ?? "",
        specialties: registration?.specialties ?? [],
        languages: registration?.languages ?? [],
        experienceYears: registration?.experienceYears ?? 0,
        consultationFeeMmk: registration?.consultationFeeMmk ?? 0,
        commissionBp: 1000,
        registrationExpiresAt: registration?.registrationExpiresAt ?? null,
        verificationLabel: "verified",
        payout: payout
          ? {
              method: payout.payoutMethod,
              accountName: payout.payoutAccountName,
              accountNumber: payout.payoutAccountNumber,
              qrUrl: null,
              verified: false,
            }
          : null,
      },
      clients: clients.map(publicClient),
      bookings: bookings.map((row) => ({
        id: row.id,
        clientId: row.clientUserId ?? row.id,
        clientName: row.clientName,
        slotLabel: row.createdAt,
        status: row.status,
        feeMmk: row.feeMmk,
        payoutMmk: splitConsultationFee(row.feeMmk).netPayout90pctMmk,
        chatThreadId: null,
      })),
      upcomingMondayPayout: payoutBody.upcomingMonday ?? null,
      payouts: payoutBody.history ?? [],
    },
  };
}
