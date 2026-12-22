/**
 * Astrologer Mode mock service.
 * Returns ONLY own bookings, assigned clients, messages, and payouts.
 * Never investor financials, opex, or other astrologers' private data.
 *
 * registerAstrologer → status pending + registration transaction (10_000 MMK
 * gross revenue). Payout fields stay private (own-scope store only).
 */

import {
  buildDashboardBundle,
  CHAT_MESSAGES,
  MOCK_ASTROLOGER_USER_ID,
  PENDING_APPLICATION,
  SUSPENDED_NOTICE,
} from "@/astrologer/fixtures";
import { allocatePublicSlug } from "@/astrologer/publicSlug";
import { assertNoPayoutLeak, stripPrivatePayoutFields } from "@/astrologer/privacy";
import type {
  AssignedClient,
  AstrologerBooking,
  AstrologerDashboardBundle,
  AstrologerReadingNote,
  AstrologerRegistrationDraft,
  AstrologerRegistrationResult,
  ChatMessage,
  ChatSendPayload,
  PayoutMethod,
  ReadingPeriod,
  RegistrationPaymentMethod,
} from "@/astrologer/types";
import {
  ANNUAL_REGISTRATION_FEE_MMK,
  ASTROLOGER_LANGS,
  ASTROLOGER_SPECIALTIES,
  PAYOUT_METHODS,
  REGISTRATION_PAYMENT_METHODS,
} from "@/astrologer/types";
import { listReservedPublicSlugs } from "@/marketplace/fixtures";

const LATENCY_MS = 280;

function delay(ms = LATENCY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** In-memory reading edits for the session (mock). */
const readingStore = new Map<string, AstrologerReadingNote>();

/** Private registration + payout store (never returned by marketplace). */
type PrivateRegistrationRecord = {
  userId: string;
  draft: AstrologerRegistrationDraft;
  status: "pending";
  registrationFeeMmk: number;
  registrationPaidAt: string;
  registrationExpiresAt: string;
  payout: {
    method: PayoutMethod;
    accountName: string;
    accountNumber: string;
    qrUrl: string | null;
    verified: false;
  };
};

const privateRegistrations = new Map<string, PrivateRegistrationRecord>();

/**
 * Mock approval store. Slugs are assigned only when status becomes approved.
 * Pending registrations stay slug-less.
 */
type ApprovedAstrologerRecord = {
  userId: string;
  displayName: string;
  publicSlug: string;
  status: "approved";
};

const approvedAstrologers = new Map<string, ApprovedAstrologerRecord>([
  [
    MOCK_ASTROLOGER_USER_ID,
    {
      userId: MOCK_ASTROLOGER_USER_ID,
      displayName: "Saya Approved",
      publicSlug: "saya-approved",
      status: "approved",
    },
  ],
]);

function takenPublicSlugs(): string[] {
  const slugs = new Set<string>(listReservedPublicSlugs());
  for (const row of approvedAstrologers.values()) {
    slugs.add(row.publicSlug);
  }
  return [...slugs];
}

/**
 * Assign a unique public_slug when an astrologer is approved.
 * Idempotent: an existing slug is kept.
 */
export function assignPublicSlugOnApproval(
  userId: string,
  displayName: string,
): string {
  const existing = approvedAstrologers.get(userId);
  if (existing) return existing.publicSlug;
  const publicSlug = allocatePublicSlug(displayName, takenPublicSlugs());
  approvedAstrologers.set(userId, {
    userId,
    displayName,
    publicSlug,
    status: "approved",
  });
  return publicSlug;
}

export function getApprovedPublicSlug(userId: string): string | null {
  return approvedAstrologers.get(userId)?.publicSlug ?? null;
}

/** Test helper — reset mock approvals except the seeded approved fixture. */
export function resetApprovedAstrologerSlugs(): void {
  approvedAstrologers.clear();
  approvedAstrologers.set(MOCK_ASTROLOGER_USER_ID, {
    userId: MOCK_ASTROLOGER_USER_ID,
    displayName: "Saya Approved",
    publicSlug: "saya-approved",
    status: "approved",
  });
}

/** Gross-revenue transactions (investor sees aggregates, not payout rails). */
export type MockTransaction = {
  id: string;
  userId: string;
  type: "astrologer_registration";
  amountMmk: number;
  currency: "MMK";
  paymentMethod: RegistrationPaymentMethod;
  status: "pending_verification" | "captured";
  countsInGrossRevenue: boolean;
  createdAt: string;
};

const transactions: MockTransaction[] = [];

function seedReadings(bundle: AstrologerDashboardBundle) {
  if (readingStore.size === 0) {
    for (const r of bundle.readings) {
      readingStore.set(r.id, { ...r });
    }
  }
}

export async function fetchAstrologerDashboard(
  astrologerUserId: string,
): Promise<AstrologerDashboardBundle> {
  await delay();
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) {
    // Own-scope empty: caller shows empty state, not peer data.
    throw new Error("NO_OWN_DATA");
  }
  seedReadings(bundle);
  const publicSlug =
    getApprovedPublicSlug(astrologerUserId) ?? bundle.profile.publicSlug;

  let upcomingMondayPayout = bundle.upcomingMondayPayout;
  let payouts = bundle.payouts;
  try {
    const { fetchAstrologerPayouts } = await import("@/services/payoutApi");
    const view = await fetchAstrologerPayouts(astrologerUserId);
    upcomingMondayPayout = view.upcomingMonday
      ? {
          status: "payout_pending",
          weekStartDate: view.upcomingMonday.weekStartDate,
          weekEndDate: view.upcomingMonday.weekEndDate,
          netPayout90pctMmk: view.upcomingMonday.netPayout90pctMmk,
          estimated: view.upcomingMonday.estimated,
        }
      : null;
    if (view.history.length > 0) {
      payouts = view.history.map((row) => ({
        id: row.id,
        periodKey: `${row.weekStartDate} – ${row.weekEndDate}`,
        weekStartDate: row.weekStartDate,
        weekEndDate: row.weekEndDate,
        grossMmk: row.totalGrossMmk,
        commissionMmk: row.commission10pctMmk,
        netMmk: row.netPayout90pctMmk,
        status: "paid_out",
        transferRef: row.transferRef,
      }));
    }
  } catch {
    // Dashboard still loads fixture bookings if the payout API is unreachable.
  }

  return {
    ...bundle,
    profile: {
      ...bundle.profile,
      publicSlug,
    },
    readings: Array.from(readingStore.values()),
    payouts,
    upcomingMondayPayout,
  };
}

export type ChatThreadContext = {
  messages: ChatMessage[];
  client: AssignedClient | null;
  clientName: string;
};

/** Own-scope chat thread + assigned client birth facts for the header. */
export async function fetchChatThreadContext(
  astrologerUserId: string,
  threadId: string,
): Promise<ChatThreadContext> {
  await delay(180);
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) {
    throw new Error("FORBIDDEN");
  }
  const booking = bundle.bookings.find(
    (b) => b.chatThreadId === threadId && b.status === "confirmed",
  );
  if (!booking) {
    throw new Error("FORBIDDEN");
  }
  const client =
    bundle.clients.find((c) => c.id === booking.clientId) ?? null;
  return {
    messages: [...(CHAT_MESSAGES[threadId] ?? [])],
    client,
    clientName: booking.clientName,
  };
}

export async function fetchChatMessages(
  astrologerUserId: string,
  threadId: string,
): Promise<ChatMessage[]> {
  const ctx = await fetchChatThreadContext(astrologerUserId, threadId);
  return ctx.messages;
}

export async function sendChatMessage(
  astrologerUserId: string,
  threadId: string,
  payload: string | ChatSendPayload,
): Promise<ChatMessage> {
  await delay(120);
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) throw new Error("FORBIDDEN");
  const ownsThread = bundle.bookings.some(
    (b) => b.chatThreadId === threadId && b.status === "confirmed",
  );
  if (!ownsThread) throw new Error("FORBIDDEN");

  const normalized: ChatSendPayload =
    typeof payload === "string"
      ? {
          body: payload.trim(),
          originalText: payload.trim(),
          originalLang: "my",
          translatedText: null,
          translatedLang: null,
        }
      : {
          body: payload.body.trim(),
          originalText: payload.originalText.trim(),
          originalLang: payload.originalLang,
          translatedText: payload.translatedText?.trim() || null,
          translatedLang: payload.translatedLang,
        };

  const msg: ChatMessage = {
    id: `m-${Date.now()}`,
    threadId,
    sender: "astrologer",
    body: normalized.body,
    sentAt: new Date().toISOString(),
    originalText: normalized.originalText,
    originalLang: normalized.originalLang,
    translatedText: normalized.translatedText,
    translatedLang: normalized.translatedLang,
  };
  const list = CHAT_MESSAGES[threadId] ?? (CHAT_MESSAGES[threadId] = []);
  list.push(msg);
  return msg;
}

export type ChatWorkspaceClient = {
  client: AssignedClient;
  booking: AstrologerBooking | null;
  threadId: string | null;
};

/** Assigned clients + confirmed chat threads for the split workspace. */
export async function fetchAstrologerChatWorkspace(
  astrologerUserId: string,
): Promise<ChatWorkspaceClient[]> {
  await delay(120);
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) throw new Error("FORBIDDEN");
  return bundle.clients.map((client) => {
    const booking =
      bundle.bookings.find(
        (b) =>
          b.clientId === client.id &&
          b.status === "confirmed" &&
          b.chatThreadId,
      ) ?? null;
    return {
      client,
      booking,
      threadId: booking?.chatThreadId ?? null,
    };
  });
}

export type ReadingDraft = {
  id?: string;
  clientId: string;
  clientName: string;
  period: ReadingPeriod;
  notes: string;
  remedies: string;
  warnings: string;
  dos: string;
  donts: string;
  send?: boolean;
};

export async function upsertReadingNote(
  astrologerUserId: string,
  draft: ReadingDraft,
): Promise<AstrologerReadingNote> {
  await delay(200);
  const bundle = buildDashboardBundle(astrologerUserId);
  if (!bundle) throw new Error("FORBIDDEN");
  const ownsClient = bundle.clients.some((c) => c.id === draft.clientId);
  if (!ownsClient) throw new Error("FORBIDDEN");

  const now = new Date().toISOString();
  const id = draft.id ?? `rd-${Date.now()}`;
  const existing = readingStore.get(id);
  const next: AstrologerReadingNote = {
    id,
    clientId: draft.clientId,
    clientName: draft.clientName,
    period: draft.period,
    notes: draft.notes,
    remedies: draft.remedies,
    warnings: draft.warnings,
    dos: draft.dos,
    donts: draft.donts,
    updatedAt: now,
    sentAt: draft.send ? now : (existing?.sentAt ?? null),
  };
  readingStore.set(id, next);
  return next;
}

export type StepValidation =
  | { ok: true }
  | { ok: false; message: string };

export function validateRegistrationStep(
  step: 1 | 2 | 3,
  draft: AstrologerRegistrationDraft,
): StepValidation {
  if (step === 1) {
    if (!draft.displayName.trim()) {
      return { ok: false, message: "display_name_required" };
    }
    if (!draft.phoneE164.trim() && !draft.email.trim()) {
      return { ok: false, message: "contact_required" };
    }
    if (!draft.cityRegion.trim()) {
      return { ok: false, message: "city_required" };
    }
    if (draft.specialties.length === 0) {
      return { ok: false, message: "specialties_required" };
    }
    for (const s of draft.specialties) {
      if (!(ASTROLOGER_SPECIALTIES as readonly string[]).includes(s)) {
        return { ok: false, message: "specialties_invalid" };
      }
    }
    if (draft.languages.length === 0) {
      return { ok: false, message: "languages_required" };
    }
    for (const lang of draft.languages) {
      if (!(ASTROLOGER_LANGS as readonly string[]).includes(lang)) {
        return { ok: false, message: "languages_invalid" };
      }
    }
    if (
      !Number.isFinite(draft.experienceYears) ||
      draft.experienceYears < 0 ||
      draft.experienceYears > 80
    ) {
      return { ok: false, message: "experience_invalid" };
    }
    if (!draft.bio.trim() || draft.bio.trim().length < 20) {
      return { ok: false, message: "bio_required" };
    }
    return { ok: true };
  }
  if (step === 2) {
    if (!(PAYOUT_METHODS as readonly string[]).includes(draft.payoutMethod)) {
      return { ok: false, message: "payout_method_invalid" };
    }
    if (!draft.payoutAccountName.trim()) {
      return { ok: false, message: "payout_name_required" };
    }
    if (!draft.payoutAccountNumber.trim()) {
      return { ok: false, message: "payout_account_required" };
    }
    return { ok: true };
  }
  if (
    !(REGISTRATION_PAYMENT_METHODS as readonly string[]).includes(
      draft.registrationPaymentMethod,
    )
  ) {
    return { ok: false, message: "reg_payment_invalid" };
  }
  if (!draft.paymentTransactionId.trim()) {
    return { ok: false, message: "transaction_id_required" };
  }
  if (!draft.paymentSlipBase64.trim() || !draft.paymentSlipMime.trim()) {
    return { ok: false, message: "payment_slip_required" };
  }
  if (!draft.acceptedTermsAndCommission) {
    return { ok: false, message: "terms_required" };
  }
  return { ok: true };
}

/**
 * Submit registration → pending. Payment stays pending_verification.
 * Does not mark the fee captured and does not approve the astrologer.
 */
export async function registerAstrologer(
  userId: string,
  draft: AstrologerRegistrationDraft,
): Promise<AstrologerRegistrationResult> {
  for (const step of [1, 2, 3] as const) {
    const v = validateRegistrationStep(step, draft);
    if (!v.ok) {
      throw new Error(`VALIDATION:${v.message}`);
    }
  }

  const { submitAstrologerRegistrationApi } = await import(
    "@/services/paymentApi"
  );
  const submitted = await submitAstrologerRegistrationApi({
    userId,
    displayName: draft.displayName.trim(),
    phoneE164: draft.phoneE164.trim(),
    email: draft.email.trim(),
    cityRegion: draft.cityRegion.trim(),
    bio: draft.bio.trim(),
    specialties: draft.specialties,
    languages: draft.languages,
    experienceYears: draft.experienceYears,
    payoutMethod: draft.payoutMethod,
    payoutAccountName: draft.payoutAccountName.trim(),
    payoutAccountNumber: draft.payoutAccountNumber.trim(),
    paymentMethod: draft.registrationPaymentMethod,
    paymentTransactionId: draft.paymentTransactionId.trim(),
    paymentSlip: {
      mimeType: draft.paymentSlipMime as "image/jpeg" | "image/png" | "image/webp",
      base64: draft.paymentSlipBase64,
    },
    acceptedTermsAndCommission: draft.acceptedTermsAndCommission,
  });

  const record: PrivateRegistrationRecord = {
    userId,
    draft: { ...draft },
    status: "pending",
    registrationFeeMmk: ANNUAL_REGISTRATION_FEE_MMK,
    registrationPaidAt: "",
    registrationExpiresAt: "",
    payout: {
      method: draft.payoutMethod,
      accountName: draft.payoutAccountName.trim(),
      accountNumber: draft.payoutAccountNumber.trim(),
      qrUrl: draft.payoutQrUrl.trim() || null,
      verified: false,
    },
  };
  privateRegistrations.set(userId, record);

  const publicSafe = stripPrivatePayoutFields({
    userId,
    status: "pending",
    displayName: draft.displayName,
    registrationFeeMmk: ANNUAL_REGISTRATION_FEE_MMK,
  });
  assertNoPayoutLeak(publicSafe);

  return {
    status: "pending",
    registrationFeeMmk: ANNUAL_REGISTRATION_FEE_MMK,
    registrationPaidAt: "",
    registrationExpiresAt: "",
    transactionId: submitted.id,
  };
}

/** Own-scope only — returns null for other users. */
export function getPrivateRegistration(userId: string) {
  return privateRegistrations.get(userId) ?? null;
}

export function listRegistrationTransactions(): MockTransaction[] {
  return [...transactions];
}

/** Investor-facing aggregate: sum registration fees, no payout PII. */
export function investorAstrologerRegistrationGross(): {
  stream: "astrologer_registration";
  grossMmk: number;
} {
  const grossMmk = transactions
    .filter((t) => t.type === "astrologer_registration" && t.countsInGrossRevenue)
    .reduce((sum, t) => sum + t.amountMmk, 0);
  const payload = {
    stream: "astrologer_registration" as const,
    grossMmk,
  };
  assertNoPayoutLeak(payload);
  return payload;
}

export function getPendingApplicationSnapshot() {
  return PENDING_APPLICATION;
}

export function getSuspendedNotice() {
  return SUSPENDED_NOTICE;
}

/** Net payout from gross consultation fee and commission bp. */
export function netPayoutMmk(feeMmk: number, commissionBp: number): number {
  return Math.round(feeMmk * (1 - commissionBp / 10000));
}
