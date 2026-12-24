import { pathToFileURL } from "node:url";

import Fastify from "fastify";
import { loadEnv } from "./config/env.js";
import {
  getOwnAstrologerDashboard,
  listAstrologerClients,
  saveAstrologerClient,
} from "./astrologerDashboard.js";
import {
  archiveApprovedAstrologer,
  editApprovedAstrologer,
  getApprovedAstrologer,
  listApprovedAstrologers,
  setApprovedAstrologerStatus,
} from "./approvedAstrologers.js";
import {
  authenticateAdminLogin,
  readAdminSession,
  type AdminAuthConfig,
} from "./adminAuth.js";
import {
  completeConsultationBooking,
  confirmConsultationBooking,
  listConsultationBookings,
  submitConsultationBooking,
} from "./bookings.js";
import {
  buildCalculationResponse,
  createMemoryReadingStore,
} from "./calculations.js";
import { createPaymentStore } from "./paymentStore.js";
import {
  getAstrologerRegistration,
  getUserAccount,
  getUserAccountByEmail,
  getUserSubscription,
  listPendingAstrologerRegistrations,
  listPendingSubscriptions,
  listPublicAstrologers,
  reviewAstrologerRegistration,
  reviewSubscription,
  submitAstrologerRegistration,
  submitSubscription,
} from "./payments.js";
import {
  createWeeklyPayoutBatches,
  getAstrologerPayoutView,
  listAdminPayoutQueue,
  markPayoutBatchPaid,
  runMondayPayoutJob,
  summarizeAccounting,
} from "./payouts.js";
import { seedWeeklyPayoutDemo } from "./payoutSeed.js";

/**
 * Phase 1 API: health plus DOB calculation and cached/fallback readings.
 * Normal users keep Google / phone stubs. Admin uses username + password
 * checked on the server; admin routes require the issued session token.
 * Bind loopback only in production/shared hosts (POS isolation: 127.0.0.1:4010).
 * AI providers are not called from this process.
 */
export async function buildApp(env = loadEnv()) {
  const app = Fastify({
    logger: env.NODE_ENV !== "test",
    bodyLimit: 4 * 1024 * 1024,
  });
  const readingStore = createMemoryReadingStore();
  const paymentStore = createPaymentStore();
  const adminAuth: AdminAuthConfig = {
    username: env.ADMIN_USERNAME,
    passwordHash: env.ADMIN_PASSWORD_HASH,
    accessSecret: env.JWT_ACCESS_SECRET,
  };

  if (env.NODE_ENV !== "production") {
    await seedWeeklyPayoutDemo(paymentStore);
    await runMondayPayoutJob(paymentStore);
  }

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
        "content-type,authorization",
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

  app.post("/v1/auth/admin/login", async (request, reply) => {
    const body = (request.body ?? {}) as {
      username?: unknown;
      password?: unknown;
    };
    const result = await authenticateAdminLogin(
      adminAuth,
      body.username,
      body.password,
    );
    if (!result.ok) {
      return reply.code(result.status).send({ error: result.error });
    }
    return reply.code(200).send({
      token: result.token,
      user: result.user,
    });
  });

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

  app.get("/v1/astrologers", async (_request, reply) => {
    const result = await listPublicAstrologers(paymentStore);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/users/:userId", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await getUserAccount(paymentStore, userId);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/users", async (request, reply) => {
    const email = String(
      (request.query as { email?: unknown } | undefined)?.email ?? "",
    );
    const result = await getUserAccountByEmail(paymentStore, email);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/admin/approved-astrologers", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await listApprovedAstrologers(
      paymentStore,
      (request.query ?? {}) as Record<string, unknown>,
    );
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/admin/approved-astrologers/:id", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const { id } = request.params as { id: string };
    const result = await getApprovedAstrologer(paymentStore, id);
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/admin/approved-astrologers/:id", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const { id } = request.params as { id: string };
    const result = await editApprovedAstrologer(
      paymentStore,
      id,
      (request.body ?? {}) as Record<string, unknown>,
    );
    return reply.code(result.status).send(result.body);
  });

  app.post(
    "/v1/admin/approved-astrologers/:id/status",
    async (request, reply) => {
      if (!readAdminSession(request.headers.authorization, adminAuth)) {
        return reply.code(403).send({ error: "admin_required" });
      }
      const { id } = request.params as { id: string };
      const status = (request.body as { status?: string } | undefined)?.status;
      if (status !== "active" && status !== "suspended") {
        return reply.code(400).send({ error: "status_invalid" });
      }
      const result = await setApprovedAstrologerStatus(
        paymentStore,
        id,
        status,
      );
      return reply.code(result.status).send(result.body);
    },
  );

  app.post(
    "/v1/admin/approved-astrologers/:id/archive",
    async (request, reply) => {
      if (!readAdminSession(request.headers.authorization, adminAuth)) {
        return reply.code(403).send({ error: "admin_required" });
      }
      const { id } = request.params as { id: string };
      const result = await archiveApprovedAstrologer(
        paymentStore,
        id,
        (request.body ?? {}) as Record<string, unknown>,
      );
      return reply.code(result.status).send(result.body);
    },
  );

  app.get("/v1/admin/astrologer-registrations", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await listPendingAstrologerRegistrations(paymentStore);
    return reply.code(result.status).send(result.body);
  });

  app.post(
    "/v1/admin/astrologer-registrations/:id/review",
    async (request, reply) => {
      if (!readAdminSession(request.headers.authorization, adminAuth)) {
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
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await listPendingSubscriptions(paymentStore);
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/admin/subscriptions/:id/review", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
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

  app.post("/v1/consultation-bookings", async (request, reply) => {
    const result = await submitConsultationBooking(
      paymentStore,
      (request.body ?? {}) as Record<string, unknown>,
    );
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/consultation-bookings/:id/confirm", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const { id } = request.params as { id: string };
    const result = await confirmConsultationBooking(paymentStore, id);
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/consultation-bookings/:id/complete", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const { id } = request.params as { id: string };
    const completedAt = (request.body as { completedAt?: string } | undefined)
      ?.completedAt;
    const result = await completeConsultationBooking(
      paymentStore,
      id,
      completedAt,
    );
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/admin/consultation-bookings", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await listConsultationBookings(paymentStore);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/admin/accounting-summary", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const body = await summarizeAccounting(paymentStore);
    return reply.code(200).send(body);
  });

  app.post("/v1/admin/payout-batches/run", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await createWeeklyPayoutBatches(paymentStore);
    return reply.code(200).send({
      weekStartDate: result.week.weekStartDate,
      weekEndDate: result.week.weekEndDate,
      createdCount: result.createdCount,
      autoPaid: false,
    });
  });

  app.get("/v1/admin/payout-batches", async (request, reply) => {
    if (!readAdminSession(request.headers.authorization, adminAuth)) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const result = await listAdminPayoutQueue(
      paymentStore,
      (request.query ?? {}) as Record<string, unknown>,
    );
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/admin/payout-batches/:id/paid", async (request, reply) => {
    const admin = readAdminSession(request.headers.authorization, adminAuth);
    if (!admin) {
      return reply.code(403).send({ error: "admin_required" });
    }
    const { id } = request.params as { id: string };
    const result = await markPayoutBatchPaid(
      paymentStore,
      id,
      (request.body ?? {}) as Record<string, unknown>,
      admin.adminId,
    );
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/astrologers/:userId/payouts", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await getAstrologerPayoutView(paymentStore, userId);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/astrologers/:userId/dashboard", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await getOwnAstrologerDashboard(paymentStore, userId);
    return reply.code(result.status).send(result.body);
  });

  app.get("/v1/astrologers/:userId/clients", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await listAstrologerClients(paymentStore, userId);
    return reply.code(result.status).send(result.body);
  });

  app.post("/v1/astrologers/:userId/clients", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await saveAstrologerClient(
      paymentStore,
      userId,
      (request.body ?? {}) as Record<string, unknown>,
    );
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

function isDirectRun(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
