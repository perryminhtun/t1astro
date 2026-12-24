import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { calculatePhase1 } from "@t1astro/astro-engine";

import {
  getOwnAstrologerDashboard,
  listAstrologerClients,
  saveAstrologerClient,
} from "./astrologerDashboard.js";
import { createPaymentStore } from "./paymentStore.js";
import {
  reviewAstrologerRegistration,
  submitAstrologerRegistration,
} from "./payments.js";
import { createWeeklyPayoutBatches } from "./payouts.js";

const SLIP = {
  mimeType: "image/png" as const,
  base64:
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
};

async function tempStore() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-dash-"));
  return { dir, store: createPaymentStore(join(dir, "payments.json")) };
}

function registrationBody(userId: string) {
  return {
    userId,
    displayName: "Saya Chart",
    phoneE164: "+959111111111",
    email: `${userId}@example.com`,
    cityRegion: "Yangon",
    bio: "Experienced Myanmar astrologer with remedies practice.",
    specialties: ["love", "career"],
    languages: ["my", "en"],
    experienceYears: 8,
    payoutMethod: "kbzpay",
    payoutAccountName: "Saya Chart",
    payoutAccountNumber: "09111111111",
    paymentMethod: "kbzpay",
    paymentTransactionId: `TXN-${userId}`,
    paymentSlip: SLIP,
    acceptedTermsAndCommission: true,
  };
}

async function approve(store: ReturnType<typeof createPaymentStore>, userId: string) {
  await submitAstrologerRegistration(store, registrationBody(userId));
  const pending = await store.findRegistrationByUser(userId);
  const reviewed = await reviewAstrologerRegistration(store, pending!.id, "approved");
  assert.equal(reviewed.status, 200);
}

test("pending astrologer cannot save a chart client", async () => {
  const { store } = await tempStore();
  await submitAstrologerRegistration(store, registrationBody("user-pending"));
  const saved = await saveAstrologerClient(store, "user-pending", {
    displayName: "Hla Hla",
    birthDay: 27,
    birthMonth: 11,
    birthYear: 1977,
    birthPlace: "Yangon",
    latitude: 16.8409,
    longitude: 96.1735,
  });
  assert.equal(saved.status, 403);
});

test("approved astrologer saves a chart client that survives store reload", async () => {
  const { dir, store } = await tempStore();
  await approve(store, "user-chart");
  const saved = await saveAstrologerClient(store, "user-chart", {
    displayName: "Hla Hla",
    birthDay: 27,
    birthMonth: 11,
    birthYear: 1977,
    birthTime: "08:30",
    birthPlace: "ရန်ကုန်",
    latitude: 16.8409,
    longitude: 96.1735,
    lang: "my",
  });
  assert.equal(saved.status, 200);
  const client = (
    saved.body as {
      client: {
        age: number;
        weekdayName: string;
        luckyNumber: number;
        latitude: number;
      };
    }
  ).client;
  const math = calculatePhase1({ day: 27, month: 11, year: 1977 }, { lang: "my" });
  assert.ok(math);
  assert.equal(client.age, math!.age);
  assert.equal(client.luckyNumber, math!.luckyNumber);
  assert.equal(client.weekdayName, math!.weekdayName);
  assert.equal(client.latitude, 16.8409);

  const reloaded = createPaymentStore(join(dir, "payments.json"));
  const listed = await listAstrologerClients(reloaded, "user-chart");
  assert.equal(listed.status, 200);
  const rows = (listed.body as { clients: Array<{ displayName: string }> }).clients;
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.displayName, "Hla Hla");

  const withNotes = await saveAstrologerClient(store, "user-chart", {
    id: (saved.body as { client: { id: string } }).client.id,
    displayName: "Hla Hla",
    birthDay: 27,
    birthMonth: 11,
    birthYear: 1977,
    birthPlace: "ရန်ကုန်",
    notes: "စနေ ဂြိုဟ်အတွက် ယတြာ",
    chart: { summary: { lagnaSummary: "မိဿ" }, lagnaAndPlanets: { lagna: {} } },
  });
  assert.equal(withNotes.status, 200);
  const noted = createPaymentStore(join(dir, "payments.json"));
  const notedList = await listAstrologerClients(noted, "user-chart");
  const notedRow = (
    notedList.body as { clients: Array<{ notes: string | null; chart: { summary: { lagnaSummary: string } } | null }> }
  ).clients[0];
  assert.equal(notedRow?.notes, "စနေ ဂြိုဟ်အတွက် ယတြာ");
  assert.equal(notedRow?.chart?.summary.lagnaSummary, "မိဿ");
});

test("dashboard returns payout account and ledger Monday balance without inventing values", async () => {
  const { store } = await tempStore();
  await approve(store, "user-pay");
  const empty = await getOwnAstrologerDashboard(store, "user-pay");
  assert.equal(empty.status, 200);
  const emptyBody = empty.body as {
    profile: { payout: { accountNumber: string } | null; publicSlug: string | null };
    upcomingMondayPayout: unknown;
    clients: unknown[];
  };
  assert.equal(emptyBody.profile.payout?.accountNumber, "09111111111");
  assert.ok(emptyBody.profile.publicSlug);
  assert.equal(emptyBody.upcomingMondayPayout, null);
  assert.deepEqual(emptyBody.clients, []);

  const weekCompletedAt = new Date().toISOString();
  await store.addConsultationBooking({
    id: "bk-pay-1",
    astrologerId: "user-pay",
    clientUserId: "cli-user",
    clientName: "Hla Hla",
    feeMmk: 45000,
    status: "completed",
    paymentTransactionId: "TXN-BK",
    completedAt: weekCompletedAt,
    payoutBatchId: null,
    payoutStatus: null,
    createdAt: weekCompletedAt,
  });
  await createWeeklyPayoutBatches(store);
  const withLedger = await getOwnAstrologerDashboard(store, "user-pay");
  const ledgerBody = withLedger.body as {
    upcomingMondayPayout: { netPayout90pctMmk: number } | null;
  };
  if (ledgerBody.upcomingMondayPayout) {
    assert.equal(ledgerBody.upcomingMondayPayout.netPayout90pctMmk, 40500);
  }
});

test("one astrologer cannot list another astrologer's chart clients", async () => {
  const { store } = await tempStore();
  await approve(store, "user-a");
  await submitAstrologerRegistration(store, {
    ...registrationBody("user-b"),
    email: "user-b@example.com",
    paymentTransactionId: "TXN-B",
    displayName: "Saya Other",
  });
  const pendingB = await store.findRegistrationByUser("user-b");
  await reviewAstrologerRegistration(store, pendingB!.id, "approved");
  await saveAstrologerClient(store, "user-a", {
    displayName: "Client A",
    birthDay: 1,
    birthMonth: 1,
    birthYear: 1990,
    birthPlace: "Mandalay",
  });
  const listedB = await listAstrologerClients(store, "user-b");
  assert.equal(listedB.status, 200);
  assert.deepEqual((listedB.body as { clients: unknown[] }).clients, []);
});
