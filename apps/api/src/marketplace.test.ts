import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { hashAdminPassword } from "./adminAuth.js";
import { loadEnv } from "./config/env.js";
import { buildApp } from "./index.js";
import { createPaymentStore } from "./paymentStore.js";
import {
  getUserAccount,
  getUserAccountByEmail,
  listPublicAstrologers,
  reviewAstrologerRegistration,
  submitAstrologerRegistration,
} from "./payments.js";

const SLIP = {
  mimeType: "image/png" as const,
  base64:
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
};

const TEST_USERNAME = "local-admin";
const TEST_PASSWORD = randomBytes(12).toString("hex");
const TEST_SECRET = randomBytes(24).toString("hex");

async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-market-"));
  return createPaymentStore(join(dir, "payments.json"));
}

function registrationBody(userId: string, extras: Record<string, unknown> = {}) {
  return {
    userId,
    displayName: "Saya Live List",
    phoneE164: "+959111111111",
    email: "saya.live@example.com",
    cityRegion: "Yangon",
    bio: "Experienced Myanmar astrologer with remedies practice.",
    specialties: ["love", "career"],
    languages: ["my", "en"],
    experienceYears: 8,
    payoutMethod: "kbzpay",
    payoutAccountName: "Saya Live List",
    payoutAccountNumber: "09111111111",
    paymentMethod: "kbzpay",
    paymentTransactionId: "TXN-REG-LIVE",
    paymentSlip: SLIP,
    acceptedTermsAndCommission: true,
    ...extras,
  };
}

async function testApp() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-market-api-"));
  process.env.PAYMENT_STORE_PATH = join(dir, "payments.json");
  const passwordHash = await hashAdminPassword(TEST_PASSWORD);
  const env = loadEnv({
    NODE_ENV: "test",
    HOST: "127.0.0.1",
    PORT: "4010",
    DATABASE_URL: "postgres://t1astro_app:CHANGE_ME@127.0.0.1:5432/t1_astro",
    CORS_ORIGINS: "http://127.0.0.1:8081",
    JWT_ACCESS_SECRET: TEST_SECRET,
    ADMIN_USERNAME: TEST_USERNAME,
    ADMIN_PASSWORD_HASH: passwordHash,
  });
  const app = await buildApp(env);
  await app.ready();
  return app;
}

test("approve sets the astrologer record to approved, active, and listed", async () => {
  const store = await tempStore();
  await submitAstrologerRegistration(store, registrationBody("user-approve"));
  const pending = await store.findRegistrationByUser("user-approve");
  assert.equal(pending?.status, "pending");
  assert.equal(pending?.listed, false);
  assert.equal(pending?.active, false);

  const approved = await reviewAstrologerRegistration(
    store,
    pending!.id,
    "approved",
  );
  assert.equal(approved.status, 200);
  const after = await store.findRegistrationByUser("user-approve");
  assert.equal(after?.status, "approved");
  assert.equal(after?.listed, true);
  assert.equal(after?.active, true);
  assert.ok(after?.publicSlug);
  assert.ok(after?.registrationExpiresAt);
});

test("public list returns only approved listed astrologers", async () => {
  const store = await tempStore();
  await submitAstrologerRegistration(
    store,
    registrationBody("user-listed", { displayName: "Saya Listed" }),
  );
  await submitAstrologerRegistration(
    store,
    registrationBody("user-pending", {
      displayName: "Saya Still Pending",
      email: "pending@example.com",
      paymentTransactionId: "TXN-PENDING",
    }),
  );
  await submitAstrologerRegistration(
    store,
    registrationBody("user-rejected", {
      displayName: "Saya Rejected",
      email: "rejected@example.com",
      paymentTransactionId: "TXN-REJECTED",
    }),
  );

  const listed = await store.findRegistrationByUser("user-listed");
  const rejected = await store.findRegistrationByUser("user-rejected");
  await reviewAstrologerRegistration(store, listed!.id, "approved");
  await reviewAstrologerRegistration(store, rejected!.id, "rejected");

  const directory = await listPublicAstrologers(store);
  assert.equal(directory.status, 200);
  const names = directory.body.astrologers.map((row) => row.name);
  assert.deepEqual(names, ["Saya Listed"]);
  assert.equal(
    directory.body.astrologers.every((row) => row.status === "approved"),
    true,
  );
  assert.equal(
    JSON.stringify(directory.body).includes("payoutAccountNumber"),
    false,
  );
});

test("approve syncs the user account role and status by userId and email", async () => {
  const store = await tempStore();
  await submitAstrologerRegistration(
    store,
    registrationBody("user-sync", { email: "sync.me@example.com" }),
  );
  const pendingAccount = await getUserAccount(store, "user-sync");
  assert.equal(pendingAccount.status, 200);
  if (pendingAccount.status !== 200) return;
  assert.equal(pendingAccount.body.astrologerStatus, "pending");
  assert.equal(pendingAccount.body.primaryRole, "user");

  const row = await store.findRegistrationByUser("user-sync");
  const approved = await reviewAstrologerRegistration(
    store,
    row!.id,
    "approved",
  );
  assert.equal(approved.status, 200);

  const byUser = await getUserAccount(store, "user-sync");
  assert.equal(byUser.status, 200);
  if (byUser.status !== 200) return;
  assert.equal(byUser.body.primaryRole, "astrologer");
  assert.equal(byUser.body.astrologerStatus, "approved");
  assert.equal(byUser.body.listed, true);
  assert.equal(byUser.body.active, true);
  assert.equal(byUser.body.roles.includes("astrologer"), true);

  const byEmail = await getUserAccountByEmail(store, "sync.me@example.com");
  assert.equal(byEmail.status, 200);
  if (byEmail.status !== 200) return;
  assert.equal(byEmail.body.userId, "user-sync");
  assert.equal(byEmail.body.primaryRole, "astrologer");
  assert.equal(byEmail.body.astrologerStatus, "approved");
});

test("public directory route hides pending rows and shows an approved astrologer", async () => {
  const app = await testApp();
  try {
    const submitted = await app.inject({
      method: "POST",
      url: "/v1/astrologer-registrations",
      payload: registrationBody("identity:google"),
    });
    assert.equal(submitted.statusCode, 201);

    const before = await app.inject({ method: "GET", url: "/v1/astrologers" });
    assert.equal(before.statusCode, 200);
    assert.deepEqual(before.json(), { astrologers: [] });

    const login = await app.inject({
      method: "POST",
      url: "/v1/auth/admin/login",
      payload: { username: TEST_USERNAME, password: TEST_PASSWORD },
    });
    const token = (login.json() as { token: string }).token;
    const queue = await app.inject({
      method: "GET",
      url: "/v1/admin/astrologer-registrations",
      headers: { authorization: `Bearer ${token}` },
    });
    const applications = (
      queue.json() as { applications: Array<{ id: string }> }
    ).applications;
    assert.equal(applications.length, 1);

    const review = await app.inject({
      method: "POST",
      url: `/v1/admin/astrologer-registrations/${applications[0]!.id}/review`,
      headers: { authorization: `Bearer ${token}` },
      payload: { decision: "approved" },
    });
    assert.equal(review.statusCode, 200);
    const reviewBody = review.json() as {
      status?: string;
      listed?: boolean;
      active?: boolean;
      account?: { primaryRole?: string; astrologerStatus?: string };
    };
    assert.equal(reviewBody.status, "approved");
    assert.equal(reviewBody.listed, true);
    assert.equal(reviewBody.active, true);
    assert.equal(reviewBody.account?.primaryRole, "astrologer");
    assert.equal(reviewBody.account?.astrologerStatus, "approved");

    const after = await app.inject({ method: "GET", url: "/v1/astrologers" });
    assert.equal(after.statusCode, 200);
    const listed = after.json() as {
      astrologers: Array<{ name: string; status: string }>;
    };
    assert.equal(listed.astrologers.length, 1);
    assert.equal(listed.astrologers[0]?.name, "Saya Live List");
    assert.equal(listed.astrologers[0]?.status, "approved");

    const account = await app.inject({
      method: "GET",
      url: "/v1/users/identity%3Agoogle",
    });
    assert.equal(account.statusCode, 200);
    const accountBody = account.json() as {
      primaryRole?: string;
      astrologerStatus?: string;
    };
    assert.equal(accountBody.primaryRole, "astrologer");
    assert.equal(accountBody.astrologerStatus, "approved");
  } finally {
    await app.close();
  }
});
