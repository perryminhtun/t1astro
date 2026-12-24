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
  listPublicAstrologers,
  reviewAstrologerRegistration,
  submitAstrologerRegistration,
} from "./payments.js";
import {
  archiveApprovedAstrologer,
  editApprovedAstrologer,
  listApprovedAstrologers,
  setApprovedAstrologerStatus,
} from "./approvedAstrologers.js";

const SLIP = {
  mimeType: "image/png" as const,
  base64:
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
};

const TEST_USERNAME = "local-admin";
const TEST_PASSWORD = randomBytes(12).toString("hex");
const TEST_SECRET = randomBytes(24).toString("hex");

async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-approved-"));
  return createPaymentStore(join(dir, "payments.json"));
}

function registrationBody(userId: string, extras: Record<string, unknown> = {}) {
  return {
    userId,
    displayName: "Saya Yangon",
    phoneE164: "+959111111111",
    email: `${userId}@example.com`,
    cityRegion: "Yangon",
    bio: "Experienced Myanmar astrologer with remedies practice.",
    specialties: ["love", "career"],
    languages: ["my", "en"],
    experienceYears: 8,
    payoutMethod: "kbzpay",
    payoutAccountName: "Saya Yangon",
    payoutAccountNumber: "09111111111",
    paymentMethod: "kbzpay",
    paymentTransactionId: `TXN-${userId}`,
    paymentSlip: SLIP,
    acceptedTermsAndCommission: true,
    ...extras,
  };
}

async function approveUser(
  store: Awaited<ReturnType<typeof tempStore>>,
  userId: string,
  extras: Record<string, unknown> = {},
) {
  await submitAstrologerRegistration(store, registrationBody(userId, extras));
  const pending = await store.findRegistrationByUser(userId);
  const approved = await reviewAstrologerRegistration(
    store,
    pending!.id,
    "approved",
  );
  assert.equal(approved.status, 200);
  return (await store.findRegistrationByUser(userId))!;
}

async function testApp() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-approved-api-"));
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

async function adminToken(app: Awaited<ReturnType<typeof testApp>>) {
  const login = await app.inject({
    method: "POST",
    url: "/v1/auth/admin/login",
    payload: { username: TEST_USERNAME, password: TEST_PASSWORD },
  });
  return (login.json() as { token: string }).token;
}

test("approved astrologer list filters by name, phone, city, and status", async () => {
  const store = await tempStore();
  const yangon = await approveUser(store, "user-yangon", {
    displayName: "Saya Yangon",
    phoneE164: "+959111111111",
    cityRegion: "Yangon",
  });
  await approveUser(store, "user-mandalay", {
    displayName: "Saya Mandalay",
    phoneE164: "+959222222222",
    cityRegion: "Mandalay",
    payoutAccountNumber: "09222222222",
  });
  await setApprovedAstrologerStatus(store, yangon.id, "suspended");

  const byName = await listApprovedAstrologers(store, { q: "Mandalay" });
  assert.equal(byName.body.astrologers.length, 1);
  assert.equal(byName.body.astrologers[0]?.displayName, "Saya Mandalay");

  const byPhone = await listApprovedAstrologers(store, { q: "09222222222" });
  assert.equal(byPhone.body.astrologers.length, 1);
  assert.equal(byPhone.body.astrologers[0]?.displayName, "Saya Mandalay");

  const byCity = await listApprovedAstrologers(store, { q: "Yangon" });
  assert.equal(byCity.body.astrologers.length, 1);
  assert.equal(byCity.body.astrologers[0]?.displayName, "Saya Yangon");

  const active = await listApprovedAstrologers(store, { status: "active" });
  assert.deepEqual(
    active.body.astrologers.map((row) => row.displayName),
    ["Saya Mandalay"],
  );

  const suspended = await listApprovedAstrologers(store, {
    status: "suspended",
  });
  assert.deepEqual(
    suspended.body.astrologers.map((row) => row.displayName),
    ["Saya Yangon"],
  );

  const all = await listApprovedAstrologers(store, { status: "all" });
  assert.equal(all.body.astrologers.length, 2);
});

test("edit saves profile and payout account fields", async () => {
  const store = await tempStore();
  const row = await approveUser(store, "user-edit");
  const edited = await editApprovedAstrologer(store, row.id, {
    displayName: "Saya Edited",
    phone: "+959333333333",
    city: "Naypyidaw",
    experienceYears: 12,
    specialties: ["health", "family"],
    languages: ["my", "zh"],
    bio: "Updated biography for the approved astrologer profile.",
    payoutAccount: {
      payoutMethod: "wavepay",
      payoutAccountName: "Saya Edited",
      payoutAccountNumber: "09333333333",
    },
  });
  assert.equal(edited.status, 200);
  if (edited.status !== 200) return;
  assert.equal(edited.body.displayName, "Saya Edited");
  assert.equal(edited.body.phoneE164, "+959333333333");
  assert.equal(edited.body.cityRegion, "Naypyidaw");
  assert.equal(edited.body.experienceYears, 12);
  assert.deepEqual(edited.body.specialties, ["health", "family"]);
  assert.deepEqual(edited.body.languages, ["my", "zh"]);
  assert.equal(
    edited.body.bio,
    "Updated biography for the approved astrologer profile.",
  );
  assert.equal(edited.body.payoutMethod, "wavepay");
  assert.equal(edited.body.payoutAccountNumber, "09333333333");

  const stored = await store.findRegistration(row.id);
  assert.equal(stored?.displayName, "Saya Edited");
  assert.equal(stored?.cityRegion, "Naypyidaw");
  const payout = await store.findAstrologerPayout("user-edit");
  assert.equal(payout?.payoutAccountNumber, "09333333333");
});

test("suspend hides the astrologer from the public marketplace and activate restores them", async () => {
  const store = await tempStore();
  const row = await approveUser(store, "user-hide", {
    displayName: "Saya Hide",
  });

  const listed = await listPublicAstrologers(store);
  assert.deepEqual(
    listed.body.astrologers.map((item) => item.name),
    ["Saya Hide"],
  );

  const suspended = await setApprovedAstrologerStatus(
    store,
    row.id,
    "suspended",
  );
  assert.equal(suspended.status, 200);
  if (suspended.status !== 200) return;
  assert.equal(suspended.body.listingStatus, "suspended");
  assert.equal(suspended.body.listed, false);

  const hidden = await listPublicAstrologers(store);
  assert.deepEqual(hidden.body.astrologers, []);

  const account = await store.findAccountByUser("user-hide");
  assert.equal(account?.astrologerStatus, "suspended");
  assert.equal(account?.listed, false);

  const activated = await setApprovedAstrologerStatus(store, row.id, "active");
  assert.equal(activated.status, 200);
  if (activated.status !== 200) return;
  assert.equal(activated.body.listingStatus, "active");
  assert.equal(activated.body.listed, true);

  const restored = await listPublicAstrologers(store);
  assert.deepEqual(
    restored.body.astrologers.map((item) => item.name),
    ["Saya Hide"],
  );
});

test("archive keeps payout ledger records", async () => {
  const store = await tempStore();
  const row = await approveUser(store, "user-archive", {
    displayName: "Saya Archive",
  });
  await store.addConsultationBooking({
    id: "bk-archive-1",
    astrologerId: "user-archive",
    clientUserId: "client-1",
    clientName: "Client",
    feeMmk: 45000,
    status: "completed",
    paymentTransactionId: "TXN-BK-ARCHIVE",
    completedAt: new Date().toISOString(),
    payoutBatchId: "batch-archive-1",
    payoutStatus: "payout_pending",
    createdAt: new Date().toISOString(),
  });
  await store.addPayoutBatch({
    id: "batch-archive-1",
    weekStartDate: "2026-12-14",
    weekEndDate: "2026-12-20",
    astrologerId: "user-archive",
    totalGrossMmk: 45000,
    commission10pctMmk: 4500,
    netPayout90pctMmk: 40500,
    status: "payout_pending",
    transferRef: null,
    paidAt: null,
    paidByAdminId: null,
    createdAt: new Date().toISOString(),
  });

  const archived = await archiveApprovedAstrologer(store, row.id, {
    status: "archived",
  });
  assert.equal(archived.status, 200);
  if (archived.status !== 200) return;
  assert.equal(archived.body.payoutRecordsKept, true);
  assert.equal(archived.body.payoutBatchCount, 1);
  assert.equal(archived.body.consultationBookingCount, 1);
  assert.equal(archived.body.payoutProfileKept, true);

  const stored = await store.findRegistration(row.id);
  assert.equal(stored?.status, "archived");
  assert.equal(stored?.listed, false);
  assert.ok(stored?.paymentSlip);

  const batches = await store.listPayoutBatches();
  assert.equal(batches.length, 1);
  assert.equal(batches[0]?.netPayout90pctMmk, 40500);
  const bookings = await store.listConsultationBookings();
  assert.equal(bookings.length, 1);
  const payout = await store.findAstrologerPayout("user-archive");
  assert.equal(payout?.astrologerId, "user-archive");

  const listed = await listApprovedAstrologers(store, {});
  assert.equal(listed.body.astrologers.length, 0);
  const marketplace = await listPublicAstrologers(store);
  assert.deepEqual(marketplace.body.astrologers, []);
});

test("approved astrologer admin routes require the admin session", async () => {
  const app = await testApp();
  try {
    const denied = await app.inject({
      method: "GET",
      url: "/v1/admin/approved-astrologers",
    });
    assert.equal(denied.statusCode, 403);
    assert.deepEqual(denied.json(), { error: "admin_required" });

    const submitted = await app.inject({
      method: "POST",
      url: "/v1/astrologer-registrations",
      payload: registrationBody("user-route"),
    });
    assert.equal(submitted.statusCode, 201);

    const token = await adminToken(app);
    const queue = await app.inject({
      method: "GET",
      url: "/v1/admin/astrologer-registrations",
      headers: { authorization: `Bearer ${token}` },
    });
    const applications = (
      queue.json() as { applications: Array<{ id: string }> }
    ).applications;
    const review = await app.inject({
      method: "POST",
      url: `/v1/admin/astrologer-registrations/${applications[0]!.id}/review`,
      headers: { authorization: `Bearer ${token}` },
      payload: { decision: "approved" },
    });
    assert.equal(review.statusCode, 200);

    const list = await app.inject({
      method: "GET",
      url: "/v1/admin/approved-astrologers?q=Yangon&status=active",
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(list.statusCode, 200);
    const body = list.json() as {
      astrologers: Array<{ id: string; displayName: string }>;
    };
    assert.equal(body.astrologers.length, 1);
    assert.equal(body.astrologers[0]?.displayName, "Saya Yangon");

    const id = body.astrologers[0]!.id;
    const edited = await app.inject({
      method: "POST",
      url: `/v1/admin/approved-astrologers/${id}`,
      headers: { authorization: `Bearer ${token}` },
      payload: {
        displayName: "Saya Route Edit",
        phone: "+959111111111",
        city: "Yangon",
        experienceYears: 9,
        specialties: ["love"],
        languages: ["my"],
        bio: "Edited from the admin route with enough biography text.",
        payoutAccount: "09111111111",
      },
    });
    assert.equal(edited.statusCode, 200);

    const suspend = await app.inject({
      method: "POST",
      url: `/v1/admin/approved-astrologers/${id}/status`,
      headers: { authorization: `Bearer ${token}` },
      payload: { status: "suspended" },
    });
    assert.equal(suspend.statusCode, 200);
    const hidden = await app.inject({ method: "GET", url: "/v1/astrologers" });
    assert.deepEqual(hidden.json(), { astrologers: [] });

    const activate = await app.inject({
      method: "POST",
      url: `/v1/admin/approved-astrologers/${id}/status`,
      headers: { authorization: `Bearer ${token}` },
      payload: { status: "active" },
    });
    assert.equal(activate.statusCode, 200);
    const shown = await app.inject({ method: "GET", url: "/v1/astrologers" });
    const shownBody = shown.json() as { astrologers: Array<{ name: string }> };
    assert.equal(shownBody.astrologers[0]?.name, "Saya Route Edit");
  } finally {
    await app.close();
  }
});
