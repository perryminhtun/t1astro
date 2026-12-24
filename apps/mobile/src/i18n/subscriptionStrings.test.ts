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

test("receiving account labels are localized", () => {
  assert.equal(subscriptionStrings.my.paymentMethodLabel, "ငွေပေးချေနည်း");
  assert.equal(subscriptionStrings.my.accountNameLabel, "အကောင့်နာမည်");
  assert.equal(subscriptionStrings.en.paymentMethodLabel, "Payment method");
  assert.equal(subscriptionStrings.en.accountNameLabel, "Account name");
  assert.equal(subscriptionStrings.zh.paymentMethodLabel, "付款方式");
  assert.equal(subscriptionStrings.zh.accountNameLabel, "账户名称");
  assert.equal(
    subscriptionStrings.my.walletLabel.includes("09972992487"),
    false,
  );
});
