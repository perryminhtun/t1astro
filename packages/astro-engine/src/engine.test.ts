import assert from "node:assert/strict";
import { test } from "node:test";

import { luckyRulesV1 } from "@t1astro/astro-rules";

import {
  calculatePhase1,
  readingCacheKey,
  resolveReading,
  selectLuckyNumber,
  substituteReading,
  validateDob,
  weekdayIndexFromDob,
  westernCompletedAge,
  yangonDateParts,
} from "./index.js";

const TODAY = { year: 2026, month: 12, day: 22 };

test("rule table keeps astrologer sign-off pending and age-parity selection", () => {
  assert.equal(luckyRulesV1.signOffRequired, true);
  assert.equal(luckyRulesV1.selection.number.method, "age_parity");
  assert.equal(luckyRulesV1.days.wed?.defaultVariant, "wed_am");
  assert.equal(luckyRulesV1.days.rahu, undefined);
  assert.deepEqual(luckyRulesV1.days.sun?.numbers, [1, 6]);
  assert.equal(luckyRulesV1.days.sun?.color.hex, "#DC2626");
});

test("27/11/1977 is Sunday with completed age 49 on 22/12/2026", () => {
  const dob = { day: 27, month: 11, year: 1977 };
  assert.equal(weekdayIndexFromDob(dob), 0);
  assert.equal(westernCompletedAge(dob, TODAY), 49);
  const result = calculatePhase1(dob, { lang: "my", today: TODAY });
  assert.ok(result);
  assert.equal(result.age, 49);
  assert.equal(result.weekdayName, "တနင်္ဂနွေ");
  assert.equal(result.luckyColorName, "အနီရောင်");
  assert.equal(result.luckyColorHex, "#DC2626");
  assert.equal(result.luckyNumber, 6);
});

test("age parity picks the second Sunday number for odd age", () => {
  assert.equal(selectLuckyNumber(49, [1, 6]), 6);
  assert.equal(selectLuckyNumber(48, [1, 6]), 1);
});

test("birthday boundary uses Asia/Yangon completed years", () => {
  assert.equal(
    westernCompletedAge({ day: 22, month: 12, year: 2000 }, TODAY),
    26,
  );
  assert.equal(
    westernCompletedAge({ day: 23, month: 12, year: 2000 }, TODAY),
    25,
  );
});

test("Feb 29 birthday counts on Mar 1 in a non-leap year", () => {
  const dob = { day: 29, month: 2, year: 2012 };
  assert.equal(
    westernCompletedAge(dob, { year: 2013, month: 2, day: 28 }),
    0,
  );
  assert.equal(
    westernCompletedAge(dob, { year: 2013, month: 3, day: 1 }),
    1,
  );
});

test("impossible and future dates are rejected", () => {
  assert.equal(validateDob({ day: 31, month: 2, year: 2000 }, TODAY).ok, false);
  assert.equal(
    validateDob({ day: 31, month: 2, year: 2000 }, TODAY).ok === false &&
      validateDob({ day: 31, month: 2, year: 2000 }, TODAY).reason,
    "impossible",
  );
  assert.equal(validateDob({ day: 29, month: 2, year: 2011 }, TODAY).reason, "impossible");
  assert.equal(validateDob({ day: 12, month: 13, year: 2000 }, TODAY).reason, "impossible");
  const future = validateDob({ day: 23, month: 12, year: 2026 }, TODAY);
  assert.equal(future.ok, false);
  if (!future.ok) assert.equal(future.reason, "future");
});

test("Wednesday stays the default Wednesday rule", () => {
  const dob = { day: 1, month: 12, year: 2021 }; // Wednesday
  assert.equal(weekdayIndexFromDob(dob), 3);
  const result = calculatePhase1(dob, { lang: "en", today: TODAY });
  assert.ok(result);
  assert.equal(result.weekdayKey, "wed");
  assert.equal(result.luckyColorHex, "#16A34A");
});

test("cached reading wins and substitutes {name}", async () => {
  const reading = await resolveReading({
    lang: "my",
    dayOfWeek: 0,
    age: 49,
    periodKey: "2026-12",
    name: "မောင်မောင်",
    lookupCache: async (key) => {
      assert.equal(key, "reading_v1_my_0_49_2026-12");
      return "မင်္ဂလာပါ {name}၊ ဒီလအတွက် စိတ်အေးချမ်းပါ။";
    },
  });
  assert.equal(reading.source, "cache");
  assert.equal(reading.status, "ready");
  assert.equal(reading.text, "မင်္ဂလာပါ မောင်မောင်၊ ဒီလအတွက် စိတ်အေးချမ်းပါ။");
});

test("cache miss uses the fallback file and substitutes {name}", async () => {
  const reading = await resolveReading({
    lang: "en",
    dayOfWeek: 0,
    age: 49,
    periodKey: "2026-12",
    name: "Maya",
    lookupCache: async () => null,
  });
  assert.equal(reading.source, "fallback");
  assert.equal(reading.status, "fallback");
  assert.match(reading.text, /Maya/);
  assert.doesNotMatch(reading.text, /\{name\}/);
});

test("name substitution is single-pass and strips braces", () => {
  assert.equal(
    substituteReading("Hi {name}", { name: "A{name}B" }),
    "Hi AnameB",
  );
});

test("cache key matches the reading_v1 pattern", () => {
  assert.equal(
    readingCacheKey({
      lang: "zh",
      dayOfWeek: 3,
      age: 28,
      periodKey: "2026-12",
    }),
    "reading_v1_zh_3_28_2026-12",
  );
});

test("yangonDateParts returns a calendar date", () => {
  const parts = yangonDateParts(new Date("2026-12-22T00:30:00Z"));
  assert.equal(parts.year, 2026);
  assert.equal(parts.month, 12);
  assert.equal(parts.day, 22);
});
