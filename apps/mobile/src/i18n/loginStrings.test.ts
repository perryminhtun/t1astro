import assert from "node:assert/strict";
import { test } from "node:test";

import { loginStrings } from "./loginStrings.ts";

test("sign-in copy is Google-only and localized", () => {
  assert.equal(loginStrings.my.helper, "Google အကောင့်ဖြင့် ဝင်ရောက်ပါ");
  assert.equal(loginStrings.en.helper, "Sign in with your Google account");
  assert.equal(loginStrings.zh.helper, "使用 Google 账号登录");

  assert.equal(loginStrings.my.continueGoogle, "Google ဖြင့် ဆက်လုပ်ရန်");
  assert.equal(loginStrings.en.continueGoogle, "Continue with Google");
  assert.equal(loginStrings.zh.continueGoogle, "使用 Google 继续");

  assert.equal(
    loginStrings.my.registerAsAstrologer,
    "ဗေဒင်ဆရာအဖြစ် စာရင်းသွင်းရန်",
  );
  assert.equal(loginStrings.en.registerAsAstrologer, "Register as Astrologer");
  assert.equal(loginStrings.zh.registerAsAstrologer, "占卜师注册");

  for (const locale of ["my", "en", "zh"] as const) {
    assert.equal("sendOtp" in loginStrings[locale], false);
    assert.equal("phoneLabel" in loginStrings[locale], false);
  }
});
