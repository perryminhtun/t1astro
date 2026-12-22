import assert from "node:assert/strict";
import { test } from "node:test";

import { subscriptionStrings } from "./subscriptionStrings.ts";

test("requested registration and upgrade copy is present", () => {
  assert.equal(
    subscriptionStrings.my.registerAsAstrologer,
    "ဗေဒင်ဆရာအဖြစ် လျှောက်ထားရန် / Register as Astrologer",
  );
  assert.equal(
    subscriptionStrings.my.upgradeCta,
    "Premium သို့ အဆင့်မြှင့်မည် (Upgrade)",
  );
  assert.equal(
    subscriptionStrings.my.resultUpgradeCta,
    "အပတ်စဉ်/လစဉ် ဟောစာတမ်းနှင့် ယတြာ အပြည့်အစုံ ကြည့်ရန် → Upgrade",
  );
  assert.equal(subscriptionStrings.en.monthlyPrice, "1000 MMK");
  assert.equal(subscriptionStrings.en.yearlyPrice, "10000 MMK");
  assert.equal("weeklyPlan" in subscriptionStrings.en, false);
});
