import assert from "node:assert/strict";
import { test } from "node:test";

import { adminStrings } from "./adminStrings.ts";

test("approved astrologers admin copy exists in Myanmar, English, and Chinese", () => {
  assert.equal(adminStrings.en.menuApproved, "Approved astrologers");
  assert.equal(adminStrings.my.menuApproved, "အတည်ပြုပြီး ဆရာများ");
  assert.equal(adminStrings.zh.menuApproved, "已批准占卜师");
  assert.equal(adminStrings.en.filterAll, "All");
  assert.equal(adminStrings.en.filterActive, "Active");
  assert.equal(adminStrings.en.filterSuspended, "Suspended");
  assert.equal(
    adminStrings.en.homeSubtitle.includes("Mobile admin stubs"),
    false,
  );

  for (const locale of ["my", "en", "zh"] as const) {
    const copy = adminStrings[locale];
    assert.ok(copy.approvedTitle.length > 0);
    assert.ok(copy.searchPlaceholder.length > 0);
    assert.ok(copy.archiveConfirm.length > 0);
    assert.ok(copy.pendingPayout.length > 0);
    assert.ok(copy.annualFeeExpiry.length > 0);
    assert.ok(copy.stackApproved.length > 0);
  }
});
