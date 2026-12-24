/**
 * Admin management for approved astrologers.
 * List, edit, suspend, activate, and archive keep payout ledger rows.
 */

import { isPayoutMethod, splitConsultationFee } from "@t1astro/shared";

import {
  isArchivedAstrologer,
  isListedAstrologer,
  isManagedAstrologer,
} from "./payments.js";
import type {
  AstrologerRegistrationRecord,
  PaymentStore,
  UserAccountRecord,
} from "./paymentStore.js";

export type ApiError = { status: number; body: { error: string } };

function fail(status: number, error: string): ApiError {
  return { status, body: { error } };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/[,،]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function digitsOnly(value: string): string {
  return value.replace(/\D+/g, "");
}

function matchesQuery(row: AstrologerRegistrationRecord, q: string): boolean {
  if (!q) return true;
  const needle = q.toLowerCase();
  if (row.displayName.toLowerCase().includes(needle)) return true;
  if (row.cityRegion.toLowerCase().includes(needle)) return true;
  const phone = row.phoneE164 ?? "";
  if (phone.toLowerCase().includes(needle)) return true;
  const qDigits = digitsOnly(q);
  const phoneDigits = digitsOnly(phone);
  if (qDigits.length >= 3 && phoneDigits) {
    if (phoneDigits.includes(qDigits)) return true;
    const qLocal = qDigits.replace(/^0+/, "");
    const phoneLocal = phoneDigits.replace(/^95/, "").replace(/^0+/, "");
    if (qLocal.length >= 3 && phoneLocal.includes(qLocal)) return true;
  }
  return false;
}

function listingStatus(
  row: AstrologerRegistrationRecord,
): "active" | "suspended" {
  return row.status === "suspended" || row.active === false
    ? "suspended"
    : "active";
}

async function pendingPayout90pctMmk(
  store: PaymentStore,
  astrologerId: string,
): Promise<number> {
  const batches = await store.listPayoutBatches();
  let total = 0;
  for (const batch of batches) {
    if (
      batch.astrologerId === astrologerId &&
      batch.status === "payout_pending"
    ) {
      total += batch.netPayout90pctMmk;
    }
  }
  const bookings = await store.listConsultationBookings();
  for (const booking of bookings) {
    if (
      booking.astrologerId === astrologerId &&
      booking.status === "completed" &&
      booking.payoutBatchId == null
    ) {
      total += splitConsultationFee(booking.feeMmk).netPayout90pctMmk;
    }
  }
  return total;
}

async function adminRow(store: PaymentStore, row: AstrologerRegistrationRecord) {
  return {
    id: row.id,
    userId: row.userId,
    displayName: row.displayName,
    phoneE164: row.phoneE164,
    email: row.email,
    cityRegion: row.cityRegion,
    experienceYears: row.experienceYears,
    specialties: row.specialties,
    languages: row.languages,
    bio: row.bio,
    payoutMethod: row.payoutMethod,
    payoutAccountName: row.payoutAccountName,
    payoutAccountNumber: row.payoutAccountNumber,
    payoutAccount: `${row.payoutMethod} · ${row.payoutAccountName} · ${row.payoutAccountNumber}`,
    annualFeeExpiryDate: row.registrationExpiresAt ?? null,
    pendingPayout90pctMmk: await pendingPayout90pctMmk(store, row.userId),
    listingStatus: listingStatus(row),
    status: row.status,
    listed: isListedAstrologer(row),
    active: row.status === "approved" && row.active !== false,
    publicSlug: row.publicSlug ?? null,
    registrationExpiresAt: row.registrationExpiresAt ?? null,
    archivedAt: row.archivedAt ?? null,
    suspendedAt: row.suspendedAt ?? null,
  };
}

async function upsertManagedAccount(
  store: PaymentStore,
  row: AstrologerRegistrationRecord,
  patch: Partial<UserAccountRecord>,
) {
  const byUser = await store.findAccountByUser(row.userId);
  const byEmail = row.email ? await store.findAccountByEmail(row.email) : null;
  const existing = byUser ?? byEmail;
  const next: UserAccountRecord = {
    email: row.email ?? existing?.email ?? null,
    phoneE164: row.phoneE164 ?? existing?.phoneE164 ?? null,
    displayName: row.displayName || existing?.displayName || "",
    roles: existing?.roles?.length ? existing.roles : ["user", "astrologer"],
    primaryRole: existing?.primaryRole ?? "astrologer",
    astrologerStatus: existing?.astrologerStatus ?? "approved",
    listed: existing?.listed ?? false,
    active: existing?.active ?? false,
    updatedAt: new Date().toISOString(),
    ...patch,
    userId: row.userId,
  };
  await store.upsertAccount(next);
  if (byEmail && byEmail.userId !== row.userId) {
    await store.upsertAccount({
      ...byEmail,
      ...patch,
      email: next.email,
      displayName: next.displayName,
      phoneE164: next.phoneE164,
      updatedAt: next.updatedAt,
    });
  }
  return next;
}

async function loadManaged(
  store: PaymentStore,
  id: string,
): Promise<AstrologerRegistrationRecord | ApiError> {
  const row = await store.findRegistration(id);
  if (!row) return fail(404, "not_found");
  if (!isManagedAstrologer(row) || isArchivedAstrologer(row)) {
    return fail(404, "not_found");
  }
  return row;
}

function isApiError(
  value: AstrologerRegistrationRecord | ApiError,
): value is ApiError {
  return (
    "body" in value &&
    typeof value.status === "number" &&
    typeof (value as ApiError).body?.error === "string"
  );
}

export async function listApprovedAstrologers(
  store: PaymentStore,
  query: Record<string, unknown>,
) {
  const q = asString(query.q ?? query.search);
  const statusRaw = asString(query.status).toLowerCase() || "all";
  const status =
    statusRaw === "active" || statusRaw === "suspended" ? statusRaw : "all";

  const rows = (await store.listRegistrations()).filter(isManagedAstrologer);
  const astrologers = [];
  for (const row of rows) {
    if (!matchesQuery(row, q)) continue;
    const item = await adminRow(store, row);
    if (status !== "all" && item.listingStatus !== status) continue;
    astrologers.push(item);
  }
  astrologers.sort((a, b) => a.displayName.localeCompare(b.displayName));
  return { status: 200, body: { astrologers } };
}

export async function getApprovedAstrologer(store: PaymentStore, id: string) {
  const row = await loadManaged(store, id);
  if (isApiError(row)) return row;
  return { status: 200, body: await adminRow(store, row) };
}

function readPayoutAccount(body: Record<string, unknown>, current: AstrologerRegistrationRecord) {
  const payout = body.payoutAccount;
  if (payout && typeof payout === "object") {
    const row = payout as Record<string, unknown>;
    return {
      payoutMethod: asString(row.payoutMethod) || current.payoutMethod,
      payoutAccountName:
        asString(row.payoutAccountName) || current.payoutAccountName,
      payoutAccountNumber:
        asString(row.payoutAccountNumber) ||
        asString(row.account) ||
        current.payoutAccountNumber,
    };
  }
  const payoutAccountNumber =
    asString(body.payoutAccountNumber) ||
    asString(body.payoutAccount) ||
    current.payoutAccountNumber;
  return {
    payoutMethod: asString(body.payoutMethod) || current.payoutMethod,
    payoutAccountName:
      asString(body.payoutAccountName) || current.payoutAccountName,
    payoutAccountNumber,
  };
}

export async function editApprovedAstrologer(
  store: PaymentStore,
  id: string,
  body: Record<string, unknown>,
) {
  const current = await loadManaged(store, id);
  if (isApiError(current)) return current;

  const displayName = asString(body.displayName) || current.displayName;
  const phone =
    asString(body.phone) || asString(body.phoneE164) || current.phoneE164 || "";
  const cityRegion =
    asString(body.city) || asString(body.cityRegion) || current.cityRegion;
  const bio = body.bio === undefined ? current.bio : asString(body.bio);
  const specialties =
    body.specialties === undefined
      ? current.specialties
      : asStringArray(body.specialties);
  const languages =
    body.languages === undefined
      ? current.languages
      : asStringArray(body.languages);
  const experienceYears =
    body.experienceYears === undefined
      ? current.experienceYears
      : Number(body.experienceYears);
  const payout = readPayoutAccount(body, current);

  if (!displayName) return fail(400, "display_name_required");
  if (!phone && !current.email) return fail(400, "contact_required");
  if (!cityRegion) return fail(400, "city_required");
  if (!bio) return fail(400, "bio_required");
  if (specialties.length === 0) return fail(400, "specialties_required");
  if (languages.length === 0) return fail(400, "languages_required");
  if (
    !Number.isFinite(experienceYears) ||
    experienceYears < 0 ||
    experienceYears > 80
  ) {
    return fail(400, "experience_invalid");
  }
  if (!isPayoutMethod(payout.payoutMethod)) {
    return fail(400, "payout_method_invalid");
  }
  if (!payout.payoutAccountName) return fail(400, "payout_name_required");
  if (!payout.payoutAccountNumber) return fail(400, "payout_account_required");

  const next = await store.updateRegistration(id, {
    displayName,
    phoneE164: phone || null,
    cityRegion,
    bio,
    specialties,
    languages,
    experienceYears,
    payoutMethod: payout.payoutMethod,
    payoutAccountName: payout.payoutAccountName,
    payoutAccountNumber: payout.payoutAccountNumber,
  });
  if (!next) return fail(404, "not_found");

  await store.upsertAstrologerPayout({
    astrologerId: next.userId,
    displayName: next.displayName,
    payoutMethod: next.payoutMethod,
    payoutAccountName: next.payoutAccountName,
    payoutAccountNumber: next.payoutAccountNumber,
  });
  await upsertManagedAccount(store, next, {
    displayName: next.displayName,
    phoneE164: next.phoneE164,
  });
  return { status: 200, body: await adminRow(store, next) };
}

export async function setApprovedAstrologerStatus(
  store: PaymentStore,
  id: string,
  status: "active" | "suspended",
) {
  const current = await loadManaged(store, id);
  if (isApiError(current)) return current;

  const now = new Date().toISOString();
  const suspended = status === "suspended";
  const next = await store.updateRegistration(id, {
    status: suspended ? "suspended" : "approved",
    listed: !suspended,
    active: !suspended,
    suspendedAt: suspended ? now : null,
  });
  if (!next) return fail(404, "not_found");

  await upsertManagedAccount(store, next, {
    roles: ["user", "astrologer"],
    primaryRole: "astrologer",
    astrologerStatus: suspended ? "suspended" : "approved",
    listed: !suspended,
    active: !suspended,
  });
  return { status: 200, body: await adminRow(store, next) };
}

export async function archiveApprovedAstrologer(
  store: PaymentStore,
  id: string,
  body: Record<string, unknown> = {},
) {
  const current = await loadManaged(store, id);
  if (isApiError(current)) return current;

  const requested = asString(body.status || body.mode).toLowerCase();
  const archivedStatus = requested === "deleted" ? "deleted" : "archived";
  const now = new Date().toISOString();
  const next = await store.updateRegistration(id, {
    status: archivedStatus,
    listed: false,
    active: false,
    archivedAt: now,
  });
  if (!next) return fail(404, "not_found");

  await upsertManagedAccount(store, next, {
    roles: ["user", "astrologer"],
    primaryRole: "astrologer",
    astrologerStatus: "suspended",
    listed: false,
    active: false,
  });

  const payoutBatches = (await store.listPayoutBatches()).filter(
    (row) => row.astrologerId === next.userId,
  );
  const consultationBookings = (await store.listConsultationBookings()).filter(
    (row) => row.astrologerId === next.userId,
  );
  const payoutProfile = await store.findAstrologerPayout(next.userId);

  return {
    status: 200,
    body: {
      id: next.id,
      userId: next.userId,
      status: next.status,
      archived: true,
      listed: false,
      active: false,
      archivedAt: next.archivedAt ?? now,
      payoutRecordsKept: true,
      payoutBatchCount: payoutBatches.length,
      consultationBookingCount: consultationBookings.length,
      payoutProfileKept: payoutProfile != null,
    },
  };
}
