import assert from "node:assert/strict";
import { test } from "node:test";

import { PENDING_APPLICATION } from "../astrologer/fixtures.ts";
import { astrologerStrings } from "./astrologerStrings.ts";

test("registration bio placeholder is useful in every locale", () => {
  assert.equal(
    astrologerStrings.my.bioPlaceholder,
    "မိမိ၏ ဟောပြောမှု အတွေ့အကြုံနှင့် ဝန်ဆောင်မှု အကျဉ်းကို ရေးပါ",
  );
  assert.equal(
    astrologerStrings.en.bioPlaceholder,
    "Briefly describe your reading experience and the services you offer",
  );
  assert.equal(
    astrologerStrings.zh.bioPlaceholder,
    "请简要填写您的占卜经验和可提供的服务",
  );
  assert.equal(astrologerStrings.my.bioPlaceholder.includes("အေဘီစီ"), false);
});

test("pending profile completeness is finished after registration", () => {
  assert.equal(PENDING_APPLICATION.profileCompletenessPct, 100);
});

test("step 3 payout terms and acceptance copy are exact in every locale", () => {
  assert.equal(
    astrologerStrings.my.payoutTermsTitle,
    "ဟောခခွဲဝေမှုနှင့် ငွေလွှဲပေးမည့် စည်းကမ်း",
  );
  assert.equal(
    astrologerStrings.en.payoutTermsTitle,
    "Commission split and payout terms",
  );
  assert.equal(astrologerStrings.zh.payoutTermsTitle, "佣金分成与结算条款");
  assert.equal(
    astrologerStrings.my.payoutTermsBody,
    "ဟောခရရှိငွေ၏ ၁၀% ကို T1 Astro ဝန်ဆောင်ခအဖြစ် နုတ်ယူပြီး ကျန် ၉၀% ကို အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ စာရင်းပိတ်ကာ တနင်္လာနေ့တိုင်း မှတ်ပုံတင်ထားသော Payout အကောင့်ထဲသို့ လွှဲပေးပါမည်။",
  );
  assert.equal(
    astrologerStrings.en.payoutTermsBody,
    "T1 Astro deducts a 10% platform commission from completed consultation fees. The remaining 90% is paid out every Monday (cut-off: Sunday 23:59) to your registered payout account.",
  );
  assert.equal(
    astrologerStrings.zh.payoutTermsBody,
    "T1 Astro 将从已完成的咨询费中扣除 10% 作为平台佣金，其余 90% 将于每周一（截止时间：周日 23:59）结算至您注册的收款账户。",
  );
  assert.equal(
    astrologerStrings.my.termsCheckbox,
    "စည်းကမ်းချက်များ၊ ဟောခ၏ ၁၀% ကော်မရှင်နှင့် အပတ်စဉ် တနင်္လာနေ့တိုင်း Payout လွှဲပေးမည့် စနစ်ကို လက်ခံပါသည်။",
  );
  assert.equal(
    astrologerStrings.en.termsCheckbox,
    "I accept the Terms, the 10% platform commission on consultation fees, and weekly Monday payouts to my registered account.",
  );
  assert.equal(
    astrologerStrings.zh.termsCheckbox,
    "我同意服务条款、咨询费 10% 的平台佣金以及每周一结算至我注册的收款账户。",
  );
});

test("step 3 submit errors name the failing field", () => {
  assert.equal(
    astrologerStrings.my.errorTransactionIdRequired,
    "Transaction ID ထည့်ပါ။",
  );
  assert.equal(
    astrologerStrings.en.errorSlipRequired,
    "Upload the payment slip image.",
  );
  assert.equal(astrologerStrings.zh.errorTermsRequired.includes("10%"), true);
  assert.notEqual(
    astrologerStrings.my.errorSubmitFailed,
    astrologerStrings.my.loadError,
  );
});

test("step 1 field errors are localized", () => {
  assert.equal(
    astrologerStrings.my.errorDisplayNameRequired,
    "ပြသမည့် နာမည် ထည့်ပါ။",
  );
  assert.equal(astrologerStrings.en.errorPhoneRequired, "Enter a phone number.");
  assert.equal(astrologerStrings.zh.errorCityRequired, "请填写城市 / 地区。");
  assert.equal(
    astrologerStrings.my.errorExperienceRequired,
    "အတွေ့အကြုံ နှစ် ထည့်ပါ။",
  );
});
