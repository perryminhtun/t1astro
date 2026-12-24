/**
 * File-backed store for astrologer registrations, user subscriptions,
 * consultation bookings, and weekly payout batches.
 * The API process has no live Postgres client yet. This store persists
 * submissions on disk under T1 Astro data only — never the POS database.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import type {
  ConsultationBookingStatus,
  PayoutBatchStatus,
} from "@t1astro/shared";

export type AstrologerApplicationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended"
  | "archived"
  | "deleted";

export type PaymentReviewStatus = "pending_verification" | "verified" | "rejected";

export type StoredSlip = {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
};

export type AstrologerRegistrationRecord = {
  id: string;
  userId: string;
  status: AstrologerApplicationStatus;
  paymentStatus: PaymentReviewStatus;
  displayName: string;
  phoneE164: string | null;
  email: string | null;
  cityRegion: string;
  bio: string;
  specialties: string[];
  languages: string[];
  experienceYears: number;
  payoutMethod: string;
  payoutAccountName: string;
  payoutAccountNumber: string;
  registrationFeeMmk: number;
  paymentMethod: string;
  paymentTransactionId: string;
  paymentSlip: StoredSlip;
  acceptedTermsAndCommission: true;
  commissionPercent: 10;
  receivingWallet: string;
  createdAt: string;
  reviewedAt: string | null;
  /** Public directory listing. Set true only after admin approval. */
  listed?: boolean;
  /** Account/listing activity. Set true only after admin approval. */
  active?: boolean;
  publicSlug?: string | null;
  registrationExpiresAt?: string | null;
  consultationFeeMmk?: number;
  archivedAt?: string | null;
  suspendedAt?: string | null;
};

export type UserAccountRecord = {
  userId: string;
  email: string | null;
  phoneE164: string | null;
  displayName: string;
  roles: Array<"user" | "astrologer" | "investor" | "admin">;
  primaryRole: "user" | "astrologer" | "investor" | "admin";
  astrologerStatus: "none" | "pending" | "approved" | "rejected" | "suspended";
  listed: boolean;
  active: boolean;
  updatedAt: string;
};

export type SubscriptionRecord = {
  id: string;
  userId: string;
  plan: "monthly" | "yearly";
  amountMmk: number;
  status: PaymentReviewStatus;
  paymentMethod: string;
  paymentTransactionId: string;
  paymentSlip: StoredSlip;
  receivingWallet: string;
  createdAt: string;
  reviewedAt: string | null;
};

export type AstrologerPayoutProfile = {
  astrologerId: string;
  displayName: string;
  payoutMethod: string;
  payoutAccountName: string;
  payoutAccountNumber: string;
};

export type ConsultationBookingRecord = {
  id: string;
  astrologerId: string;
  clientUserId: string | null;
  clientName: string;
  feeMmk: number;
  status: ConsultationBookingStatus;
  paymentTransactionId: string | null;
  completedAt: string | null;
  payoutBatchId: string | null;
  /** Linked weekly batch status. Null until the booking enters a batch. */
  payoutStatus: "payout_pending" | "paid_out" | null;
  createdAt: string;
};

export type PayoutBatchRecord = {
  id: string;
  weekStartDate: string;
  weekEndDate: string;
  astrologerId: string;
  totalGrossMmk: number;
  commission10pctMmk: number;
  netPayout90pctMmk: number;
  status: PayoutBatchStatus;
  transferRef: string | null;
  paidAt: string | null;
  paidByAdminId: string | null;
  createdAt: string;
};

/** Chart client saved by an approved astrologer. Own-scope only. */
export type AstrologerClientRecord = {
  id: string;
  astrologerId: string;
  displayName: string;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  birthTime: string | null;
  birthPlace: string;
  latitude: number | null;
  longitude: number | null;
  weekdayIndex: number;
  weekdayName: string;
  age: number;
  luckyColorName: string;
  luckyColorHex: string;
  luckyNumber: number;
  readingText: string;
  notes: string | null;
  timezone: string | null;
  chart: unknown;
  createdAt: string;
  updatedAt: string;
};

export type PaymentStoreData = {
  registrations: AstrologerRegistrationRecord[];
  subscriptions: SubscriptionRecord[];
  astrologerPayouts: AstrologerPayoutProfile[];
  consultationBookings: ConsultationBookingRecord[];
  payoutBatches: PayoutBatchRecord[];
  accounts: UserAccountRecord[];
  astrologerClients: AstrologerClientRecord[];
};

const EMPTY: PaymentStoreData = {
  registrations: [],
  subscriptions: [],
  astrologerPayouts: [],
  consultationBookings: [],
  payoutBatches: [],
  accounts: [],
  astrologerClients: [],
};

export function defaultPaymentStorePath(): string {
  const fromEnv = process.env.PAYMENT_STORE_PATH?.trim();
  if (fromEnv) return fromEnv;
  return join(process.cwd(), ".data", "payments.json");
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function createPaymentStore(filePath = defaultPaymentStorePath()) {
  let cache: PaymentStoreData | null = null;

  async function load(): Promise<PaymentStoreData> {
    if (cache) return cache;
    try {
      const raw = await readFile(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<PaymentStoreData>;
      cache = {
        registrations: asArray(parsed.registrations),
        subscriptions: asArray(parsed.subscriptions),
        astrologerPayouts: asArray(parsed.astrologerPayouts),
        consultationBookings: asArray<ConsultationBookingRecord>(
          parsed.consultationBookings,
        ).map((row) => ({
          ...row,
          payoutBatchId: row.payoutBatchId ?? null,
          payoutStatus: row.payoutStatus ?? null,
        })),
        payoutBatches: asArray(parsed.payoutBatches),
        accounts: asArray(parsed.accounts),
        astrologerClients: asArray<AstrologerClientRecord>(parsed.astrologerClients).map(
          (row) => ({
            ...row,
            notes: row.notes ?? null,
            timezone: row.timezone ?? null,
            chart: row.chart ?? null,
          }),
        ),
      };
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") throw err;
      cache = { ...EMPTY };
    }
    return cache;
  }

  async function save(next: PaymentStoreData): Promise<void> {
    cache = next;
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(next, null, 2), "utf8");
  }

  return {
    filePath,
    async snapshot() {
      return load();
    },
    async listRegistrations() {
      return (await load()).registrations;
    },
    async listSubscriptions() {
      return (await load()).subscriptions;
    },
    async listAstrologerPayouts() {
      return (await load()).astrologerPayouts;
    },
    async listConsultationBookings() {
      return (await load()).consultationBookings;
    },
    async listPayoutBatches() {
      return (await load()).payoutBatches;
    },
    async listAccounts() {
      return (await load()).accounts;
    },
    async listAstrologerClients(astrologerId?: string) {
      const rows = (await load()).astrologerClients;
      if (!astrologerId) return rows;
      return rows.filter((row) => row.astrologerId === astrologerId);
    },
    async findAstrologerClient(id: string) {
      const rows = (await load()).astrologerClients;
      return rows.find((row) => row.id === id) ?? null;
    },
    async upsertAstrologerClient(record: AstrologerClientRecord) {
      const data = await load();
      const astrologerClients = data.astrologerClients.filter(
        (row) => row.id !== record.id,
      );
      astrologerClients.push(record);
      await save({ ...data, astrologerClients });
      return record;
    },
    async findAccountByUser(userId: string) {
      const rows = (await load()).accounts;
      return rows.find((row) => row.userId === userId) ?? null;
    },
    async findAccountByEmail(email: string) {
      const needle = email.trim().toLowerCase();
      if (!needle) return null;
      const rows = (await load()).accounts;
      return (
        rows.find((row) => (row.email ?? "").trim().toLowerCase() === needle) ??
        null
      );
    },
    async upsertAccount(record: UserAccountRecord) {
      const data = await load();
      const accounts = data.accounts.filter((row) => row.userId !== record.userId);
      accounts.push(record);
      await save({ ...data, accounts });
      return record;
    },
    async findRegistrationByUser(userId: string) {
      const rows = (await load()).registrations;
      return [...rows].reverse().find((row) => row.userId === userId) ?? null;
    },
    async findRegistration(id: string) {
      const rows = (await load()).registrations;
      return rows.find((row) => row.id === id) ?? null;
    },
    async findSubscriptionByUser(userId: string) {
      const rows = (await load()).subscriptions.filter(
        (row) => row.userId === userId,
      );
      return rows.at(-1) ?? null;
    },
    async findAstrologerPayout(astrologerId: string) {
      const rows = (await load()).astrologerPayouts;
      return rows.find((row) => row.astrologerId === astrologerId) ?? null;
    },
    async findConsultationBooking(id: string) {
      const rows = (await load()).consultationBookings;
      return rows.find((row) => row.id === id) ?? null;
    },
    async findPayoutBatch(id: string) {
      const rows = (await load()).payoutBatches;
      return rows.find((row) => row.id === id) ?? null;
    },
    async upsertRegistration(record: AstrologerRegistrationRecord) {
      const data = await load();
      const registrations = data.registrations.filter(
        (row) =>
          row.userId !== record.userId ||
          row.status === "approved" ||
          row.status === "suspended" ||
          row.status === "archived" ||
          row.status === "deleted",
      );
      registrations.push(record);
      await save({ ...data, registrations });
      return record;
    },
    async addSubscription(record: SubscriptionRecord) {
      const data = await load();
      await save({
        ...data,
        subscriptions: [...data.subscriptions, record],
      });
      return record;
    },
    async upsertAstrologerPayout(record: AstrologerPayoutProfile) {
      const data = await load();
      const astrologerPayouts = data.astrologerPayouts.filter(
        (row) => row.astrologerId !== record.astrologerId,
      );
      astrologerPayouts.push(record);
      await save({ ...data, astrologerPayouts });
      return record;
    },
    async addConsultationBooking(record: ConsultationBookingRecord) {
      const data = await load();
      await save({
        ...data,
        consultationBookings: [...data.consultationBookings, record],
      });
      return record;
    },
    async addPayoutBatch(record: PayoutBatchRecord) {
      const data = await load();
      await save({
        ...data,
        payoutBatches: [...data.payoutBatches, record],
      });
      return record;
    },
    async updateRegistration(
      id: string,
      patch: Partial<AstrologerRegistrationRecord>,
    ) {
      const data = await load();
      const index = data.registrations.findIndex((row) => row.id === id);
      if (index < 0) return null;
      const current = data.registrations[index];
      if (!current) return null;
      const next: AstrologerRegistrationRecord = { ...current, ...patch };
      const registrations = [...data.registrations];
      registrations[index] = next;
      await save({ ...data, registrations });
      return next;
    },
    async updateSubscription(id: string, patch: Partial<SubscriptionRecord>) {
      const data = await load();
      const index = data.subscriptions.findIndex((row) => row.id === id);
      if (index < 0) return null;
      const current = data.subscriptions[index];
      if (!current) return null;
      const next: SubscriptionRecord = { ...current, ...patch };
      const subscriptions = [...data.subscriptions];
      subscriptions[index] = next;
      await save({ ...data, subscriptions });
      return next;
    },
    async updateConsultationBooking(
      id: string,
      patch: Partial<ConsultationBookingRecord>,
    ) {
      const data = await load();
      const index = data.consultationBookings.findIndex((row) => row.id === id);
      if (index < 0) return null;
      const current = data.consultationBookings[index];
      if (!current) return null;
      const next: ConsultationBookingRecord = { ...current, ...patch };
      const consultationBookings = [...data.consultationBookings];
      consultationBookings[index] = next;
      await save({ ...data, consultationBookings });
      return next;
    },
    async updatePayoutBatch(id: string, patch: Partial<PayoutBatchRecord>) {
      const data = await load();
      const index = data.payoutBatches.findIndex((row) => row.id === id);
      if (index < 0) return null;
      const current = data.payoutBatches[index];
      if (!current) return null;
      const next: PayoutBatchRecord = { ...current, ...patch };
      const payoutBatches = [...data.payoutBatches];
      payoutBatches[index] = next;
      await save({ ...data, payoutBatches });
      return next;
    },
    async replaceAll(next: PaymentStoreData) {
      await save({
        registrations: [...next.registrations],
        subscriptions: [...next.subscriptions],
        astrologerPayouts: [...next.astrologerPayouts],
        consultationBookings: [...next.consultationBookings],
        payoutBatches: [...next.payoutBatches],
        accounts: [...(next.accounts ?? [])],
        astrologerClients: [...(next.astrologerClients ?? [])],
      });
    },
    async resetForTests() {
      cache = {
        registrations: [],
        subscriptions: [],
        astrologerPayouts: [],
        consultationBookings: [],
        payoutBatches: [],
        accounts: [],
        astrologerClients: [],
      };
      await save(cache);
    },
  };
}

export type PaymentStore = ReturnType<typeof createPaymentStore>;
