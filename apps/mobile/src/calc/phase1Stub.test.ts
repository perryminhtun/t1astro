import assert from "node:assert/strict";
import { test } from "node:test";

import { calculatePhase1Stub, checkDob } from "./phase1Stub.ts";

test("known date 27/11/1977 returns lucky color and number", () => {
  const result = calculatePhase1Stub(
    { day: 27, month: 11, year: 1977 },
    "my",
  );
  assert.ok(result);
  assert.equal(result.weekdayIndex, 0);
  assert.equal(result.luckyColorHex, "#DC2626");
  assert.equal(typeof result.luckyNumber, "number");
  assert.equal(result.signOffRequired, true);
});

test("impossible day/month values are rejected", () => {
  const check = checkDob({ day: 31, month: 2, year: 2001 });
  assert.equal(check.ok, false);
  if (!check.ok) assert.equal(check.reason, "impossible");
});
