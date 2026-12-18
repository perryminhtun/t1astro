import Fastify from "fastify";
import { loadEnv } from "./config/env.js";

/**
 * M0 stub API.
 * Auth (later): Google Sign-In + Phone OTP only.
 * Onboarding (later): Step1 name+DOB required; Step2 birth time/city optional skip.
 * Bind loopback only in production/shared hosts (POS isolation: 127.0.0.1:4010).
 */
async function main() {
  const env = loadEnv();
  const app = Fastify({ logger: true });

  app.get("/healthz", async () => ({
    ok: true,
    service: "t1-astro-api",
    env: env.NODE_ENV,
  }));

  // Refuse non-loopback bind unless explicitly developing locally with HOST override documented.
  if (env.NODE_ENV === "production" && env.HOST !== "127.0.0.1") {
    throw new Error(
      "POS isolation: production API must bind HOST=127.0.0.1 (got " +
        env.HOST +
        ")",
    );
  }

  await app.listen({ host: env.HOST, port: env.PORT });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
