import assert from "node:assert/strict";
import { test } from "node:test";

import { astrologerStrings } from "./astrologerStrings.ts";

test("dashboard readings tab uses ဟောစာတမ်း / ယတြာ", () => {
  assert.equal(astrologerStrings.my.tabReadings, "ဟောစာတမ်း / ယတြာ");
  assert.equal(astrologerStrings.my.readingsTitle, "ဟောစာတမ်းနှင့် ယတြာ");
  assert.equal(astrologerStrings.en.tabReadings, "Readings");
  assert.equal(astrologerStrings.zh.tabReadings, "解读 / 化解");
  assert.equal(astrologerStrings.my.tabChart, "ဇာတာထုတ်ရန်");
});

test("empty states name the next action", () => {
  for (const locale of ["my", "en", "zh"] as const) {
    const copy = astrologerStrings[locale];
    assert.ok(copy.todayEmptyNext.length > 12);
    assert.ok(copy.clientsEmptyNext.length > 12);
    assert.ok(copy.readingsEmptyNext.length > 12);
    assert.ok(copy.bookingsEmptyNext.length > 12);
    assert.ok(copy.earningsMondayEmpty.length > 12);
  }
});
