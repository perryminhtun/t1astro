import assert from "node:assert/strict";
import { test } from "node:test";

import {
  WEEKLY_PAYOUT_COPY_MY,
  completedAtInWeek,
  platformFeeRevenueMmk,
  previousPayoutWeek,
  splitConsultationFee,
  yangonLocalToUtcMs,
  yangonWeekContaining,
} from "./payouts.js";

test("completed consultation splits 10% revenue and 90% payable", () => {
  const split = splitConsultationFee(45000);
  assert.equal(split.grossMmk, 45000);
  assert.equal(split.commission10pctMmk, 4500);
  assert.equal(split.netPayout90pctMmk, 40500);
  assert.equal(split.t1AstroRevenueMmk, 4500);
  assert.equal(split.astrologerPayableMmk, 40500);
});

test("subscription and registration fees are 100% T1 Astro revenue and never enter a payout", () => {
  const subscription = platformFeeRevenueMmk(1000);
  const registration = platformFeeRevenueMmk(10000);
  assert.equal(subscription.t1AstroRevenueMmk, 1000);
  assert.equal(subscription.astrologerPayableMmk, 0);
  assert.equal(subscription.entersPayout, false);
  assert.equal(registration.t1AstroRevenueMmk, 10000);
  assert.equal(registration.astrologerPayableMmk, 0);
  assert.equal(registration.entersPayout, false);
});

test("previous week is Monday through Sunday 23:59 Asia/Yangon", () => {
  const tuesday = new Date(yangonLocalToUtcMs(2026, 12, 22, 12, 0, 0));
  const week = previousPayoutWeek(tuesday);
  assert.equal(week.weekStartDate, "2026-12-14");
  assert.equal(week.weekEndDate, "2026-12-20");
  const sundayCutoff = new Date(
    yangonLocalToUtcMs(2026, 12, 20, 23, 59, 0),
  ).toISOString();
  const mondayAfter = new Date(
    yangonLocalToUtcMs(2026, 12, 21, 0, 0, 0),
  ).toISOString();
  assert.equal(completedAtInWeek(sundayCutoff, week), true);
  assert.equal(completedAtInWeek(mondayAfter, week), false);
});

test("current Yangon week starts Monday", () => {
  const tuesday = new Date(yangonLocalToUtcMs(2026, 12, 22, 9, 0, 0));
  const week = yangonWeekContaining(tuesday);
  assert.equal(week.weekStartDate, "2026-12-21");
  assert.equal(week.weekEndDate, "2026-12-27");
});

test("weekly payout Burmese copy is exact", () => {
  assert.equal(
    WEEKLY_PAYOUT_COPY_MY,
    "အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ ပြီးစီးသော ဟောပြောမှုများကို တနင်္လာနေ့တိုင်း ၁၀% ကော်မရှင်ဖြတ်၍ စုပေါင်း လွှဲပေးပါမည်။",
  );
});
