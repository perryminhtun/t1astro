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
  UserAccountRecord,
} from "./paymentStore.js";

const SLIP_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const DEFAULT_SESSION_PRICE_MMK = 30000;
const REGISTRATION_TERM_MS = 365 * 24 * 60 * 60 * 1000;
const PUBLIC_LANGS = new Set(["my", "en", "zh"]);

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
    publicSlug: row.publicSlug ?? null,
    listed: isListedAstrologer(row),
    active: isActiveAstrologer(row),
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
    publicSlug: row.publicSlug ?? null,
    listed: isListedAstrologer(row),
    active: isActiveAstrologer(row),
    registrationExpiresAt: row.registrationExpiresAt ?? null,
  };
}

function slugifyDisplayName(displayName: string): string {
  const ascii = displayName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
  return ascii || "astrologer";
}

function allocatePublicSlug(displayName: string, taken: Iterable<string>): string {
  const used = new Set(
    Array.from(taken, (slug) => slug.trim().toLowerCase()).filter(Boolean),
  );
  const base = slugifyDisplayName(displayName);
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export function isManagedAstrologer(
  row: Pick<AstrologerRegistrationRecord, "status">,
): boolean {
  return row.status === "approved" || row.status === "suspended";
}

export function isArchivedAstrologer(
  row: Pick<AstrologerRegistrationRecord, "status">,
): boolean {
  return row.status === "archived" || row.status === "deleted";
}

export function isActiveAstrologer(
  row: Pick<AstrologerRegistrationRecord, "status" | "active">,
): boolean {
  return row.status === "approved" && row.active !== false;
}

export function isListedAstrologer(
  row: Pick<
    AstrologerRegistrationRecord,
    "status" | "listed" | "active" | "registrationExpiresAt"
  >,
  now: Date = new Date(),
): boolean {
  if (row.status !== "approved") return false;
  if (row.listed === false || row.active === false) return false;
  if (row.registrationExpiresAt) {
    const expires = Date.parse(row.registrationExpiresAt);
    if (Number.isFinite(expires) && expires <= now.getTime()) return false;
  }
  return true;
}

function publicAccount(row: UserAccountRecord) {
  return {
    userId: row.userId,
    email: row.email,
    phoneE164: row.phoneE164,
    displayName: row.displayName,
    roles: row.roles,
    primaryRole: row.primaryRole,
    astrologerStatus: row.astrologerStatus,
    listed: row.listed,
    active: row.active,
  };
}

function publicMarketplaceRow(row: AstrologerRegistrationRecord) {
  const languages = row.languages.filter((code): code is "my" | "en" | "zh" =>
    PUBLIC_LANGS.has(code),
  );
  return {
    id: row.id,
    userId: row.userId,
    name: row.displayName,
    publicSlug: row.publicSlug ?? null,
    verified: true,
    specialties: row.specialties,
    experienceYears: row.experienceYears,
    languages: languages.length > 0 ? languages : (["my"] as Array<"my" | "en" | "zh">),
    rating: 0,
    reviewCount: 0,
    sessionPriceMmk: row.consultationFeeMmk ?? DEFAULT_SESSION_PRICE_MMK,
    badges: [] as string[],
    status: "approved" as const,
    listed: true,
    active: true,
    registrationExpiresAt:
      row.registrationExpiresAt ??
      new Date(Date.now() + REGISTRATION_TERM_MS).toISOString(),
    cityRegion: row.cityRegion,
    bio: row.bio,
  };
}

async function upsertAccountFromRegistration(
  store: PaymentStore,
  row: AstrologerRegistrationRecord,
  patch: Partial<UserAccountRecord>,
): Promise<UserAccountRecord> {
  const byUser = await store.findAccountByUser(row.userId);
  const byEmail = row.email ? await store.findAccountByEmail(row.email) : null;
  const existing = byUser ?? byEmail;
  const next: UserAccountRecord = {
    email: row.email ?? existing?.email ?? null,
    phoneE164: row.phoneE164 ?? existing?.phoneE164 ?? null,
    displayName: row.displayName || existing?.displayName || "",
    roles: existing?.roles?.length ? existing.roles : ["user"],
    primaryRole: existing?.primaryRole ?? "user",
    astrologerStatus: existing?.astrologerStatus ?? "none",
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
      updatedAt: next.updatedAt,
    });
  }
  return next;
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
  if (
    existing &&
    (existing.status === "approved" ||
      existing.status === "suspended" ||
      isArchivedAstrologer(existing))
  ) {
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
    listed: false,
    active: false,
    publicSlug: null,
    registrationExpiresAt: null,
    consultationFeeMmk: DEFAULT_SESSION_PRICE_MMK,
  };
  await store.upsertRegistration(record);
  await upsertAccountFromRegistration(store, record, {
    astrologerStatus: "pending",
    listed: false,
    active: false,
  });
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
  const reviewedAt = new Date().toISOString();
  const approved = decision === "approved";
  let publicSlug = current.publicSlug ?? null;
  if (approved && !publicSlug) {
    const taken = (await store.listRegistrations())
      .map((row) => row.publicSlug)
      .filter((slug): slug is string => Boolean(slug));
    publicSlug = allocatePublicSlug(current.displayName, taken);
  }
  const next = await store.updateRegistration(id, {
    status: decision,
    paymentStatus: approved ? "verified" : "rejected",
    reviewedAt,
    listed: approved,
    active: approved,
    publicSlug: approved ? publicSlug : current.publicSlug ?? null,
    registrationExpiresAt: approved
      ? new Date(Date.parse(reviewedAt) + REGISTRATION_TERM_MS).toISOString()
      : current.registrationExpiresAt ?? null,
  });
  if (!next) return fail(404, "not_found");
  if (approved) {
    await store.upsertAstrologerPayout({
      astrologerId: next.userId,
      displayName: next.displayName,
      payoutMethod: next.payoutMethod,
      payoutAccountName: next.payoutAccountName,
      payoutAccountNumber: next.payoutAccountNumber,
    });
    await upsertAccountFromRegistration(store, next, {
      roles: ["user", "astrologer"],
      primaryRole: "astrologer",
      astrologerStatus: "approved",
      listed: true,
      active: true,
    });
  } else {
    await upsertAccountFromRegistration(store, next, {
      roles: ["user"],
      primaryRole: "user",
      astrologerStatus: "rejected",
      listed: false,
      active: false,
    });
  }
  const account =
    (await store.findAccountByUser(next.userId)) ??
    (next.email ? await store.findAccountByEmail(next.email) : null);
  return {
    status: 200,
    body: {
      ...adminRegistration(next),
      account: account ? publicAccount(account) : null,
    },
  };
}

export async function listPublicAstrologers(store: PaymentStore, now = new Date()) {
  const rows = await store.listRegistrations();
  const astrologers = rows
    .filter((row) => isListedAstrologer(row, now))
    .map(publicMarketplaceRow);
  return { status: 200, body: { astrologers } };
}

export async function getUserAccount(store: PaymentStore, userId: string) {
  const row = await store.findAccountByUser(userId);
  if (!row) return fail(404, "not_found");
  return { status: 200, body: publicAccount(row) };
}

export async function getUserAccountByEmail(store: PaymentStore, email: string) {
  const row = await store.findAccountByEmail(email);
  if (!row) return fail(404, "not_found");
  return { status: 200, body: publicAccount(row) };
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
