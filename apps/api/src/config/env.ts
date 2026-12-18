import { apiEnvSchema, type ApiEnv } from "@t1astro/shared";

export function loadEnv(env: NodeJS.ProcessEnv = process.env): ApiEnv {
  const parsed = apiEnvSchema.safeParse(env);
  if (!parsed.success) {
    const detail = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid API env: ${detail}`);
  }
  return parsed.data;
}
