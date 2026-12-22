/**
 * File-backed store for astrologer registrations and user subscriptions.
 * The API process has no live Postgres client yet. This store persists
 * submissions on disk under T1 Astro data only — never t1pos_db.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export type AstrologerApplicationStatus =
  | "pending"
  | "approved"
  | "rejected";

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

export type PaymentStoreData = {
  registrations: AstrologerRegistrationRecord[];
  subscriptions: SubscriptionRecord[];
};

const EMPTY: PaymentStoreData = { registrations: [], subscriptions: [] };

export function defaultPaymentStorePath(): string {
  const fromEnv = process.env.PAYMENT_STORE_PATH?.trim();
  if (fromEnv) return fromEnv;
  return join(process.cwd(), ".data", "payments.json");
}

export function createPaymentStore(filePath = defaultPaymentStorePath()) {
  let cache: PaymentStoreData | null = null;

  async function load(): Promise<PaymentStoreData> {
    if (cache) return cache;
    try {
      const raw = await readFile(filePath, "utf8");
      const parsed = JSON.parse(raw) as PaymentStoreData;
      cache = {
        registrations: Array.isArray(parsed.registrations)
          ? parsed.registrations
          : [],
        subscriptions: Array.isArray(parsed.subscriptions)
          ? parsed.subscriptions
          : [],
      };
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") throw err;
      cache = { registrations: [], subscriptions: [] };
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
    async listRegistrations() {
      return (await load()).registrations;
    },
    async listSubscriptions() {
      return (await load()).subscriptions;
    },
    async findRegistrationByUser(userId: string) {
      const rows = (await load()).registrations;
      return [...rows].reverse().find((row) => row.userId === userId) ?? null;
    },
    async findSubscriptionByUser(userId: string) {
      const rows = (await load()).subscriptions.filter(
        (row) => row.userId === userId,
      );
      return rows.at(-1) ?? null;
    },
    async upsertRegistration(record: AstrologerRegistrationRecord) {
      const data = await load();
      const registrations = data.registrations.filter(
        (row) => row.userId !== record.userId || row.status === "approved",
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
    async resetForTests() {
      cache = { ...EMPTY, registrations: [], subscriptions: [] };
      await save(cache);
    },
  };
}

export type PaymentStore = ReturnType<typeof createPaymentStore>;
