import { z } from "zod";

/**
 * API env schema (zod). Values come from process env only — no hardcoded host/IP/paths.
 * Local defaults documented in infra/env/.env.example (HOST=127.0.0.1 PORT=4010, DB t1_astro).
 */
export const apiEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  HOST: z.string().default("127.0.0.1"),
  PORT: z.coerce.number().int().positive().default(4010),
  DATABASE_URL: z
    .string()
    .min(1)
    .describe("Postgres URL for t1_astro only (never POS DB)"),
  PUBLIC_API_URL: z.string().url().optional(),
  PUBLIC_WEB_URL: z.string().url().optional(),
  CORS_ORIGINS: z.string().default("http://127.0.0.1:5173"),
  JWT_ACCESS_SECRET: z.string().min(16).optional(),
  JWT_REFRESH_SECRET: z.string().min(16).optional(),
  SUPPORTED_LANGS: z.string().default("my,en,zh"),
  PG_POOL_MAX: z.coerce.number().int().positive().max(8).default(5),
  // Auth (later milestones) — Google + Phone OTP only
  GOOGLE_CLIENT_ID: z.string().optional(),
  PHONE_OTP_PROVIDER: z.string().optional(),
  // Admin username/password login. Store only a password hash, never plaintext.
  ADMIN_USERNAME: z.string().optional(),
  ADMIN_PASSWORD_HASH: z.string().optional(),
  // AI (later milestones) — model name from env, never hardcode
  AI_PROVIDER: z.string().optional(),
  AI_MODEL: z.string().optional(),
  AI_API_KEY: z.string().optional(),
});

export type ApiEnv = z.infer<typeof apiEnvSchema>;
