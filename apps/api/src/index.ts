import Fastify from "fastify";
import { loadEnv } from "./config/env.js";
import {
  buildCalculationResponse,
  createMemoryReadingStore,
} from "./calculations.js";
import { createPaymentStore } from "./paymentStore.js";
import {
  getAstrologerRegistration,
  getUserSubscription,
  listPendingAstrologerRegistrations,
  listPendingSubscriptions,
  reviewAstrologerRegistration,
  reviewSubscription,
  submitAstrologerRegistration,
  submitSubscription,
} from "./payments.js";

/**
 * Phase 1 API: health plus DOB calculation and cached/fallback readings.
 * Auth (later): Google Sign-In + Phone OTP only.
 * Bind loopback only in production/shared hosts (POS isolation: 127.0.0.1:4010).
 * AI providers are not called from this process.
 */
export async function buildApp(env = loadEnv()) {
  const app = Fastify({ logger: true, bodyLimit: 4 * 1024 * 1024 });
  const readingStore = createMemoryReadingStore();
  const paymentStore = createPaymentStore();

  app.addHook("onRequest", async (request, reply) => {
    const origin = request.headers.origin;
    const allowed = new Set(
      env.CORS_ORIGINS.split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    );
    if (env.NODE_ENV !== "production") {
      allowed.add("http://127.0.0.1:8081");
      allowed.add("http://localhost:8081");
    }
    if (origin && allowed.has(origin)) {
      reply.header("Access-Control-Allow-Origin", origin);
      reply.header(
        "Access-Control-Allow-Headers",
        "content-type,x-t1astro-role",
      );
      reply.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    }
    if (request.method === "OPTIONS") {
      return reply.code(204).send();
    }
  });

  app.get("/healthz", async () => ({
    ok: true,
    service: "t1-astro-api",
    env: env.NODE_ENV,
  }));

  app.post("/calculations", async (request, reply) => {
    const result = await buildCalculationResponse(
      (request.body ?? {}) as Record<string, unknown>,
      readingStore,
    );
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/calculations", async (request, reply) => {
    const result = await buildCalculationResponse(
      (request.body ?? {}) as Record<string, unknown>,
      readingStore,
    );
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/astrologer-registrations", async (request, reply) => {
    const result = await submitAstrologerRegistration(
      paymentStore,
      (request.body ?? {}) as Record<string, unknown>,
    );
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/astrologer-registrations/:userId", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await getAstrologerRegistration(paymentStore, userId);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/admin/astrologer-registrations", async (request, reply) => {
    if (request.headers["x-t1astro-role"] !== "admin") {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await listPendingAstrologerRegistrations(paymentStore);
    return reply.code(result.status).send(result.body);
  });

  app.post(
    "/v1/admin/astrologer-registrations/:id/review",
    async (request, reply) => {
      if (request.headers["x-t1astro-role"] !== "admin") {
        return reply.code(403).send({ error: "admin_required" });
      }
      const { id } = request.params as { id: string };
      const decision = (request.body as { decision?: string } | undefined)
        ?.decision;
      if (decision !== "approved" && decision !== "rejected") {
        return reply.code(400).send({ error: "decision_invalid" });
      }
      const result = await reviewAstrologerRegistration(
        paymentStore,
        id,
        decision,
      );
      return reply.code(result.status).send(result.body);
    },
  );

  app.post("/v1/subscriptions", async (request, reply) => {
    const result = await submitSubscription(
      paymentStore,
      (request.body ?? {}) as Record<string, unknown>,
    );
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/subscriptions/:userId", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await getUserSubscription(paymentStore, userId);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/admin/subscriptions", async (request, reply) => {
    if (request.headers["x-t1astro-role"] !== "admin") {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await listPendingSubscriptions(paymentStore);
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/admin/subscriptions/:id/review", async (request, reply) => {
    if (request.headers["x-t1astro-role"] !== "admin") {
      return reply.code(403).send({ error: "admin_required" });
    }
    const { id } = request.params as { id: string };
    const decision = (request.body as { decision?: string } | undefined)
      ?.decision;
    if (decision !== "verified" && decision !== "rejected") {
      return reply.code(400).send({ error: "decision_invalid" });
    }
    const result = await reviewSubscription(paymentStore, id, decision);
    return reply.code(result.status).send(result.body);
  });

  return app;
}

async function main() {
  const env = loadEnv();

  // Refuse non-loopback bind unless explicitly developing locally with HOST override documented.
  if (env.NODE_ENV === "production" && env.HOST !== "127.0.0.1") {
    throw new Error(
      "POS isolation: production API must bind HOST=127.0.0.1 (got " +
        env.HOST +
        ")",
    );
  }

  const app = await buildApp(env);
  await app.listen({ host: env.HOST, port: env.PORT });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
