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
