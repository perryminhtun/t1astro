/**
 * Drizzle schema stubs for M0 readiness.
 * Full migrations land in a later milestone. Built-in Postgres only — no extensions.
 *
 * Database: t1_astro (shared cluster with POS; never touch t1pos_db).
 * Roles (M6): t1astro_app (runtime), t1astro_migrate (DDL/dump).
 *
 * --- Auth decision (M0, implement later) ---
 * Providers: Google Sign-In + Phone OTP only (no Email OTP / Apple in Phase 1 surface).
 * auth_identities.provider expected values: 'google' | 'phone'
 *
 * --- Onboarding (M0, implement later) ---
 * Step 1 required: display_name + dob (DD/MM/YYYY). Google name may autofill display_name.
 * Step 2 optional/skippable: birth_time, birth_city (nullable).
 * Phase 1 math = DOB-only (birth_time/city unused until later phases).
 *
 * --- Astrologer profiles / registration (Phase 2 stub) ---
 * Payout fields (payout_method, payout_account_*, payout_qr_url, payout_verified)
 * are PRIVATE — never expose via marketplace directory or investor aggregate APIs.
 * Registration fee: default 10_000 MMK/year → transactions.type = astrologer_registration
 * counts toward gross revenue (70/30 settlement later).
 */

import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  displayName: varchar("display_name", { length: 120 }).notNull(),
  /** Date of birth (calendar date). Input UX: DD/MM/YYYY. */
  dob: date("dob").notNull(),
  /**
   * Optional onboarding step 2 — unused by Phase 1 math.
   * Stored for future birth-time / city features; skippable at signup.
   */
  birthTime: varchar("birth_time", { length: 16 }),
  birthCity: varchar("birth_city", { length: 120 }),
  phoneE164: varchar("phone_e164", { length: 20 }),
  email: varchar("email", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Linked auth providers. M0 decision: google | phone only.
 * Do not add email/apple rows until product revisits auth surface.
 */
export const authIdentities = pgTable("auth_identities", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  /** 'google' | 'phone' */
  provider: varchar("provider", { length: 32 }).notNull(),
  providerUserId: text("provider_user_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Astrologer marketplace profile (Phase 2 stub).
 * Public directory may project non-payout columns only when
 * status = 'approved' AND registration_expires_at > now().
 * public_slug is unique and assigned on approval for the personal QR link.
 */
export const astrologerProfiles = pgTable(
  "astrologer_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    /** none|pending|approved|rejected|suspended — app-level lifecycle. */
    status: varchar("status", { length: 32 }).notNull().default("pending"),
    displayName: varchar("display_name", { length: 120 }).notNull(),
    /**
     * Unique public handle assigned when status becomes `approved`.
     * Used in https://astro.t1system.uk/a/{public_slug}?src=qr
     * Null until approval. Collisions get a numeric suffix (saya-min-htet-2).
     */
    publicSlug: varchar("public_slug", { length: 80 }).unique(),
    phoneE164: varchar("phone_e164", { length: 20 }),
    email: varchar("email", { length: 255 }),
    cityRegion: varchar("city_region", { length: 120 }),
    avatarUrl: text("avatar_url"),
    bio: text("bio"),
    /** JSON array of specialty keys (mahabote, kp, horoscope, …). */
    specialties: text("specialties").notNull().default("[]"),
    /** JSON array of language codes (my, en, zh). */
    languages: text("languages").notNull().default("[]"),
    experienceYears: integer("experience_years").notNull().default(0),
    proofNotes: text("proof_notes"),
    consultationFeeMmk: integer("consultation_fee_mmk").notNull().default(0),
    capacityLimit: integer("capacity_limit").notNull().default(10),
    /** Annual registration fee amount (default 10_000 MMK). */
    registrationFeeMmk: integer("registration_fee_mmk").notNull().default(10000),
    registrationPaidAt: timestamp("registration_paid_at", { withTimezone: true }),
    registrationExpiresAt: timestamp("registration_expires_at", {
      withTimezone: true,
    }),
    /**
     * PRIVATE payout fields — never select into marketplace / investor APIs.
     * payout_method CHECK: kbzpay | wavepay | ayapay | mmqr | bank
     */
    payoutMethod: varchar("payout_method", { length: 32 }),
    payoutAccountName: varchar("payout_account_name", { length: 120 }),
    payoutAccountNumber: varchar("payout_account_number", { length: 64 }),
    payoutQrUrl: text("payout_qr_url"),
    payoutVerified: boolean("payout_verified").notNull().default(false),
    acceptedTermsAt: timestamp("accepted_terms_at", { withTimezone: true }),
    /** Platform booking commission acknowledgment (default 10% = 1000 bp). */
    commissionBpAck: integer("commission_bp_ack").notNull().default(1000),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "astrologer_profiles_payout_method_check",
      sql`${t.payoutMethod} is null or ${t.payoutMethod} in ('kbzpay','wavepay','ayapay','mmqr','bank')`,
    ),
  ],
);

/**
 * Customer / B2B payment events (not the append-only finance ledger).
 * type `astrologer_registration` = 10_000 MMK into gross revenue (70/30 later).
 */
export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    /**
     * user_subscription | booking_fee | astrologer_registration | …
     */
    type: varchar("type", { length: 64 }).notNull(),
    amountMmk: integer("amount_mmk").notNull(),
    currency: varchar("currency", { length: 8 }).notNull().default("MMK"),
    /** Placeholder provider: kbzpay | wavepay | ayapay | mmqr | … */
    paymentMethod: varchar("payment_method", { length: 32 }),
    /** User-entered wallet/bank transfer id. */
    paymentTransactionId: varchar("payment_transaction_id", { length: 80 }),
    /** Slip image stored privately; never a generated QR payload. */
    paymentSlipMime: varchar("payment_slip_mime", { length: 32 }),
    status: varchar("status", { length: 32 }).notNull().default("pending"),
    /** When settled into gross revenue for investor aggregates. */
    countsInGrossRevenue: boolean("counts_in_gross_revenue").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "transactions_type_check",
      sql`${t.type} in ('user_subscription','booking_fee','astrologer_registration','banner_featured','addon_course_sponsor')`,
    ),
  ],
);

/**
 * User subscription purchases. Plans are monthly (1000 MMK) or yearly
 * (10000 MMK) only — no weekly plan. Status stays pending_verification
 * until an admin verifies the slip. Premium is not granted on submit.
 */
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    plan: varchar("plan", { length: 16 }).notNull(),
    amountMmk: integer("amount_mmk").notNull(),
    status: varchar("status", { length: 32 })
      .notNull()
      .default("pending_verification"),
    paymentMethod: varchar("payment_method", { length: 32 }),
    paymentTransactionId: varchar("payment_transaction_id", { length: 80 }),
    paymentSlipMime: varchar("payment_slip_mime", { length: 32 }),
    receivingWallet: varchar("receiving_wallet", { length: 20 })
      .notNull()
      .default("09972992487"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  },
  (t) => [
    check(
      "subscriptions_plan_check",
      sql`${t.plan} in ('monthly','yearly')`,
    ),
    check(
      "subscriptions_status_check",
      sql`${t.status} in ('pending_verification','verified','rejected')`,
    ),
  ],
);

/**
 * Weekly Monday payout batch. One row per astrologer for the previous
 * Monday–Sunday week (Sunday 23:59 Asia/Yangon cutoff). Created as
 * payout_pending. paid_out requires transfer_ref, paid_at, and paid_by_admin_id.
 * Never auto-marked paid.
 */
export const payoutBatches = pgTable(
  "payout_batches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    weekStartDate: date("week_start_date").notNull(),
    weekEndDate: date("week_end_date").notNull(),
    astrologerId: uuid("astrologer_id").notNull(),
    totalGrossMmk: integer("total_gross_mmk").notNull(),
    commission10pctMmk: integer("commission_10pct_mmk").notNull(),
    netPayout90pctMmk: integer("net_payout_90pct_mmk").notNull(),
    /** payout_pending | paid_out */
    status: varchar("status", { length: 32 }).notNull().default("payout_pending"),
    transferRef: varchar("transfer_ref", { length: 80 }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    paidByAdminId: uuid("paid_by_admin_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "payout_batches_status_check",
      sql`${t.status} in ('payout_pending','paid_out')`,
    ),
  ],
);

/**
 * 1-on-1 consultation booking. Fee is collected into the T1 Astro account
 * first. Status: pending_verification -> confirmed -> completed.
 * payout_batch_id is nullable and set only when a completed booking enters
 * a weekly Monday batch. Subscription and registration fees never use this table.
 */
export const consultationBookings = pgTable(
  "consultation_bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    astrologerId: uuid("astrologer_id").notNull(),
    clientUserId: uuid("client_user_id"),
    clientName: varchar("client_name", { length: 120 }).notNull(),
    feeMmk: integer("fee_mmk").notNull(),
    status: varchar("status", { length: 32 })
      .notNull()
      .default("pending_verification"),
    paymentTransactionId: varchar("payment_transaction_id", { length: 80 }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    payoutBatchId: uuid("payout_batch_id").references(() => payoutBatches.id),
    payoutStatus: varchar("payout_status", { length: 32 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "consultation_bookings_status_check",
      sql`${t.status} in ('pending_verification','confirmed','completed','cancelled')`,
    ),
    check(
      "consultation_bookings_payout_status_check",
      sql`${t.payoutStatus} is null or ${t.payoutStatus} in ('payout_pending','paid_out')`,
    ),
  ],
);

/**
 * Cached Phase 1 readings. Text keeps `{name}` (and optional lucky placeholders).
 * Fallback templates are not stored here.
 */
export const cachedReadings = pgTable(
  "cached_readings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    cacheKey: varchar("cache_key", { length: 120 }).notNull().unique(),
    language: varchar("language", { length: 16 }).notNull(),
    dayOfWeek: integer("day_of_week").notNull(),
    age: integer("age").notNull(),
    periodKey: varchar("period_key", { length: 16 }).notNull(),
    readingText: text("reading_text").notNull(),
    aiModel: varchar("ai_model", { length: 80 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "cached_readings_day_of_week_check",
      sql`${t.dayOfWeek} between 0 and 6`,
    ),
  ],
);

/**
 * 1:1 astrologer ↔ client chat. Translation columns store the astrologer's
 * original utterance plus the optional target-language preview that was sent.
 */
export const chatMessages = pgTable(
  "chat_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    threadId: uuid("thread_id").notNull(),
    sender: varchar("sender", { length: 32 }).notNull(),
    body: text("body").notNull(),
    originalText: text("original_text").notNull(),
    originalLang: varchar("original_lang", { length: 16 }).notNull(),
    translatedText: text("translated_text"),
    translatedLang: varchar("translated_lang", { length: 16 }),
    sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "chat_messages_sender_check",
      sql`${t.sender} in ('astrologer','client')`,
    ),
    check(
      "chat_messages_original_lang_check",
      sql`${t.originalLang} in ('my','en','zh-CN')`,
    ),
    check(
      "chat_messages_translated_lang_check",
      sql`${t.translatedLang} is null or ${t.translatedLang} in ('my','en','zh-CN')`,
    ),
  ],
);
