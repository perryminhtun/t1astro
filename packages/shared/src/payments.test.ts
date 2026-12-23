import assert from "node:assert/strict";
import { test } from "node:test";

import {
  MONTHLY_SUBSCRIPTION_MMK,
  SUBSCRIPTION_PLANS,
  T1_ASTRO_RECEIVING_ACCOUNT_NAME,
  MAX_PAYMENT_SLIP_BYTES,
  T1_ASTRO_RECEIVING_WALLET,
  YEARLY_SUBSCRIPTION_MMK,
  isSubscriptionPlan,
} from "./payments.js";

test("only monthly and yearly plans exist", () => {
  assert.deepEqual([...SUBSCRIPTION_PLANS], ["monthly", "yearly"]);
  assert.equal(isSubscriptionPlan("weekly"), false);
  assert.equal(MONTHLY_SUBSCRIPTION_MMK, 1000);
  assert.equal(YEARLY_SUBSCRIPTION_MMK, 10000);
});

test("temporary receiving wallet is the specified number", () => {
  assert.equal(T1_ASTRO_RECEIVING_WALLET, "09972992487");
  assert.equal(T1_ASTRO_RECEIVING_ACCOUNT_NAME, "T1 Astro");
});

test("payment slip byte limit stays at 1.5 MB", () => {
  assert.equal(MAX_PAYMENT_SLIP_BYTES, 1_500_000);
});
