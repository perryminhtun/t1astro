import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildCalculationResponse,
  createMemoryReadingStore,
} from "./calculations.js";

const TODAY = { year: 2026, month: 12, day: 22 };

test("calculation returns math and fallback reading when cache is empty", async () => {
  const result = await buildCalculationResponse(
    {
      subject_name: "Maya",
      birth_day: 27,
      birth_month: 11,
      birth_year: 1977,
      lang: "en",
    },
    createMemoryReadingStore(),
    TODAY,
  );
  assert.equal(result.status, 200);
  if (result.status !== 200) return;
  assert.equal(result.body.age, 49);
  assert.equal(result.body.dayOfWeek, 0);
  assert.equal(result.body.luckyNumber, 6);
  assert.equal(result.body.luckyColor.hex, "#DC2626");
  assert.equal(result.body.signOffRequired, true);
  assert.equal(result.body.reading.source, "fallback");
  assert.match(result.body.reading.text, /Maya/);
});

test("cached reading is preferred and substitutes {name}", async () => {
  const store = createMemoryReadingStore({
    "reading_v1_en_0_49_2026-12": "Hello {name}, this cached reading is ready.",
  });
  const result = await buildCalculationResponse(
    {
      subject_name: "Maya",
      birth_day: 27,
      birth_month: 11,
      birth_year: 1977,
      lang: "en",
    },
    store,
    TODAY,
  );
  assert.equal(result.status, 200);
  if (result.status !== 200) return;
  assert.equal(result.body.reading.source, "cache");
  assert.equal(result.body.reading.text, "Hello Maya, this cached reading is ready.");
});

test("impossible and future dates return a reason", async () => {
  const impossible = await buildCalculationResponse(
    {
      subject_name: "Maya",
      birth_day: 31,
      birth_month: 2,
      birth_year: 2000,
      lang: "my",
    },
    createMemoryReadingStore(),
    TODAY,
  );
  assert.equal(impossible.status, 400);
  if (impossible.status === 400) {
    assert.equal(impossible.body.reason, "impossible");
  }

  const future = await buildCalculationResponse(
    {
      subject_name: "Maya",
      birth_day: 23,
      birth_month: 12,
      birth_year: 2026,
      lang: "my",
    },
    createMemoryReadingStore(),
    TODAY,
  );
  assert.equal(future.status, 400);
  if (future.status === 400) {
    assert.equal(future.body.reason, "future");
  }
});
