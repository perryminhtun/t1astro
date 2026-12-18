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
 */

import {
  date,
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
