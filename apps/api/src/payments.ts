/**
 * Astrologer registration and user subscription submit handlers.
 * Submissions stay pending until an admin reviews them.
 * Never auto-approve and never mark a user Premium on submit.
 */

import {
  ANNUAL_ASTROLOGER_REGISTRATION_FEE_MMK,
  MAX_PAYMENT_SLIP_BYTES,
  PLATFORM_COMMISSION_PERCENT,
  T1_ASTRO_RECEIVING_WALLET,
  isPaymentMethod,
  isPayoutMethod,
  isSubscriptionPlan,
  subscriptionAmountMmk,
} from "@t1astro/shared";

import type {
  AstrologerRegistrationRecord,
  PaymentStore,
  StoredSlip,
  SubscriptionRecord,
} from "./paymentStore.js";

const SLIP_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

export type ApiError = { status: number; body: { error: string } };

function fail(status: number, error: string): ApiError {
  return { status, body: { error } };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeSlipMime(mimeType: string): string {
  return mimeType === "image/jpg" ? "image/jpeg" : mimeType;
}

function stripSlipBase64(value: string): string {
  const comma = value.indexOf(",");
  const raw =
    value.startsWith("data:") && comma >= 0 ? value.slice(comma + 1) : value;
  return raw.replace(/\s+/g, "");
}

export type SlipParseResult =
  | { ok: true; slip: StoredSlip }
  | { ok: false; error: "payment_slip_required" | "payment_slip_invalid" | "payment_slip_too_large" };

export function parsePaymentSlipResult(value: unknown): SlipParseResult {
  if (!value || typeof value !== "object") {
    return { ok: false, error: "payment_slip_required" };
  }
  const row = value as { mimeType?: unknown; base64?: unknown };
  const mimeType = normalizeSlipMime(asString(row.mimeType));
  const base64 = stripSlipBase64(asString(row.base64));
  if (!mimeType && !base64) return { ok: false, error: "payment_slip_required" };
  if (!SLIP_MIME.has(mimeType) || !base64) {
    return { ok: false, error: "payment_slip_invalid" };
  }
  const bytes = Buffer.byteLength(base64, "base64");
  if (bytes <= 0) return { ok: false, error: "payment_slip_invalid" };
  if (bytes > MAX_PAYMENT_SLIP_BYTES) {
    return { ok: false, error: "payment_slip_too_large" };
  }
  return {
    ok: true,
    slip: {
      mimeType: mimeType as StoredSlip["mimeType"],
      base64,
    },
  };
}

export function parsePaymentSlip(value: unknown): StoredSlip | null {
  const parsed = parsePaymentSlipResult(value);
  return parsed.ok ? parsed.slip : null;
}

function publicRegistration(row: AstrologerRegistrationRecord) {
  return {
    id: row.id,
    userId: row.userId,
    status: row.status,
    paymentStatus: row.paymentStatus,
    displayName: row.displayName,
    cityRegion: row.cityRegion,
    registrationFeeMmk: row.registrationFeeMmk,
    paymentMethod: row.paymentMethod,
    paymentTransactionId: row.paymentTransactionId,
    receivingWallet: row.receivingWallet,
    createdAt: row.createdAt,
  };
}

function adminRegistration(row: AstrologerRegistrationRecord) {
  return {
    ...publicRegistration(row),
    phoneE164: row.phoneE164,
    email: row.email,
    bio: row.bio,
    specialties: row.specialties,
    languages: row.languages,
    experienceYears: row.experienceYears,
    payoutMethod: row.payoutMethod,
    payoutAccountName: row.payoutAccountName,
    payoutAccountNumber: row.payoutAccountNumber,
    paymentSlip: row.paymentSlip,
    commissionPercent: row.commissionPercent,
    reviewedAt: row.reviewedAt,
  };
}

function publicSubscription(row: SubscriptionRecord) {
  return {
    id: row.id,
    userId: row.userId,
    plan: row.plan,
    amountMmk: row.amountMmk,
    status: row.status,
    paymentMethod: row.paymentMethod,
    paymentTransactionId: row.paymentTransactionId,
    receivingWallet: row.receivingWallet,
    createdAt: row.createdAt,
  };
}

export async function submitAstrologerRegistration(
  store: PaymentStore,
  body: Record<string, unknown>,
) {
  const userId = asString(body.userId);
  const displayName = asString(body.displayName);
  const phoneE164 = asString(body.phoneE164) || null;
  const email = asString(body.email) || null;
  const cityRegion = asString(body.cityRegion);
  const bio = asString(body.bio);
  const specialties = asStringArray(body.specialties);
  const languages = asStringArray(body.languages);
  const experienceYears = Number(body.experienceYears);
  const payoutMethod = asString(body.payoutMethod);
  const payoutAccountName = asString(body.payoutAccountName);
  const payoutAccountNumber = asString(body.payoutAccountNumber);
  const paymentMethod = asString(body.paymentMethod);
  const paymentTransactionId = asString(body.paymentTransactionId);
  const slipResult = parsePaymentSlipResult(body.paymentSlip);
  const accepted = body.acceptedTermsAndCommission === true;

  if (!userId) return fail(400, "user_id_required");
  if (!displayName) return fail(400, "display_name_required");
  if (!phoneE164 && !email) return fail(400, "contact_required");
  if (!cityRegion) return fail(400, "city_required");
  if (bio.length < 20) return fail(400, "bio_required");
  if (specialties.length === 0) return fail(400, "specialties_required");
  if (languages.length === 0) return fail(400, "languages_required");
  if (
    !Number.isFinite(experienceYears) ||
    experienceYears < 0 ||
    experienceYears > 80
  ) {
    return fail(400, "experience_invalid");
  }
  if (!isPayoutMethod(payoutMethod)) return fail(400, "payout_method_invalid");
  if (!payoutAccountName) return fail(400, "payout_name_required");
  if (!payoutAccountNumber) return fail(400, "payout_account_required");
  if (!isPaymentMethod(paymentMethod)) return fail(400, "payment_method_invalid");
  if (!paymentTransactionId) return fail(400, "transaction_id_required");
  if (!slipResult.ok) return fail(400, slipResult.error);
  if (!accepted) return fail(400, "terms_required");

  const existing = await store.findRegistrationByUser(userId);
  if (existing?.status === "pending") {
    return fail(409, "already_pending");
  }
  if (existing?.status === "approved") {
    return fail(409, "already_approved");
  }

  const record: AstrologerRegistrationRecord = {
    id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId,
    status: "pending",
    paymentStatus: "pending_verification",
    displayName,
    phoneE164,
    email,
    cityRegion,
    bio,
    specialties,
    languages,
    experienceYears,
    payoutMethod,
    payoutAccountName,
    payoutAccountNumber,
    registrationFeeMmk: ANNUAL_ASTROLOGER_REGISTRATION_FEE_MMK,
    paymentMethod,
    paymentTransactionId,
    paymentSlip: slipResult.slip,
    acceptedTermsAndCommission: true,
    commissionPercent: PLATFORM_COMMISSION_PERCENT,
    receivingWallet: T1_ASTRO_RECEIVING_WALLET,
    createdAt: new Date().toISOString(),
    reviewedAt: null,
  };
  await store.upsertRegistration(record);
  return { status: 201, body: publicRegistration(record) };
}

export async function getAstrologerRegistration(
  store: PaymentStore,
  userId: string,
) {
  const row = await store.findRegistrationByUser(userId);
  if (!row) return { status: 404, body: { error: "not_found" } };
  return { status: 200, body: publicRegistration(row) };
}

export async function listPendingAstrologerRegistrations(store: PaymentStore) {
  const rows = await store.listRegistrations();
  return {
    status: 200,
    body: {
      applications: rows
        .filter((row) => row.status === "pending")
        .map(adminRegistration),
    },
  };
}

export async function reviewAstrologerRegistration(
  store: PaymentStore,
  id: string,
  decision: "approved" | "rejected",
) {
  const rows = await store.listRegistrations();
  const current = rows.find((row) => row.id === id);
  if (!current) return fail(404, "not_found");
  if (current.status !== "pending") return fail(409, "not_pending");
  const next = await store.updateRegistration(id, {
    status: decision,
    paymentStatus: decision === "approved" ? "verified" : "rejected",
    reviewedAt: new Date().toISOString(),
  });
  if (!next) return fail(404, "not_found");
  if (decision === "approved") {
    await store.upsertAstrologerPayout({
      astrologerId: next.userId,
      displayName: next.displayName,
      payoutMethod: next.payoutMethod,
      payoutAccountName: next.payoutAccountName,
      payoutAccountNumber: next.payoutAccountNumber,
    });
  }
  return { status: 200, body: adminRegistration(next) };
}

export async function submitSubscription(
  store: PaymentStore,
  body: Record<string, unknown>,
) {
  const userId = asString(body.userId);
  const plan = body.plan;
  const paymentMethod = asString(body.paymentMethod);
  const paymentTransactionId = asString(body.paymentTransactionId);
  const slipResult = parsePaymentSlipResult(body.paymentSlip);

  if (!userId) return fail(400, "user_id_required");
  if (!isSubscriptionPlan(plan)) return fail(400, "plan_invalid");
  if (!isPaymentMethod(paymentMethod)) return fail(400, "payment_method_invalid");
  if (!paymentTransactionId) return fail(400, "transaction_id_required");
  if (!slipResult.ok) return fail(400, slipResult.error);

  const existing = await store.findSubscriptionByUser(userId);
  if (existing?.status === "pending_verification") {
    return fail(409, "already_pending");
  }

  const record: SubscriptionRecord = {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId,
    plan,
    amountMmk: subscriptionAmountMmk(plan),
    status: "pending_verification",
    paymentMethod,
    paymentTransactionId,
    paymentSlip: slipResult.slip,
    receivingWallet: T1_ASTRO_RECEIVING_WALLET,
    createdAt: new Date().toISOString(),
    reviewedAt: null,
  };
  await store.addSubscription(record);
  return { status: 201, body: publicSubscription(record) };
}

export async function getUserSubscription(store: PaymentStore, userId: string) {
  const rows = (await store.listSubscriptions()).filter(
    (row) => row.userId === userId,
  );
  const verified = [...rows]
    .reverse()
    .find((row) => row.status === "verified");
  const latest = rows.at(-1) ?? null;
  const premium = Boolean(verified);
  return {
    status: 200,
    body: {
      planBadge: premium ? "Premium" : "Free",
      premium,
      pendingVerification: latest?.status === "pending_verification",
      latest: latest ? publicSubscription(latest) : null,
      verified: verified ? publicSubscription(verified) : null,
    },
  };
}

export async function listPendingSubscriptions(store: PaymentStore) {
  const rows = await store.listSubscriptions();
  return {
    status: 200,
    body: {
      subscriptions: rows
        .filter((row) => row.status === "pending_verification")
        .map((row) => ({
          ...publicSubscription(row),
          paymentSlip: row.paymentSlip,
        })),
    },
  };
}

export async function reviewSubscription(
  store: PaymentStore,
  id: string,
  decision: "verified" | "rejected",
) {
  const rows = await store.listSubscriptions();
  const current = rows.find((row) => row.id === id);
  if (!current) return fail(404, "not_found");
  if (current.status !== "pending_verification") {
    return fail(409, "not_pending");
  }
  const next = await store.updateSubscription(id, {
    status: decision,
    reviewedAt: new Date().toISOString(),
  });
  if (!next) return fail(404, "not_found");
  return {
    status: 200,
    body: publicSubscription(next),
  };
}
