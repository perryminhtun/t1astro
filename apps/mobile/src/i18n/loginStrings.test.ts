import assert from "node:assert/strict";
import { test } from "node:test";

import { loginStrings } from "./loginStrings.ts";

test("sign-in copy keeps Google user login; admin copy stays for the web admin route", () => {
  assert.equal(loginStrings.my.helper, "Google အကောင့်ဖြင့် ဝင်ရောက်ပါ");
  assert.equal(loginStrings.en.helper, "Sign in with your Google account");
  assert.equal(loginStrings.zh.helper, "使用 Google 账号登录");

  assert.equal(loginStrings.my.continueGoogle, "Google ဖြင့်ဝင်ရန်");
  assert.equal(loginStrings.en.continueGoogle, "Continue with Google");
  assert.equal(loginStrings.zh.continueGoogle, "使用 Google 继续");

  assert.equal(
    loginStrings.my.registerAsAstrologer,
    "ဗေဒင်ဆရာအဖြစ် စာရင်းသွင်းရန်",
  );
  assert.equal(loginStrings.en.registerAsAstrologer, "Register as Astrologer");
  assert.equal(loginStrings.zh.registerAsAstrologer, "占卜师注册");

  assert.equal(loginStrings.my.adminLogin, "အက်ဒမင် ဝင်ရောက်ရန်");
  assert.equal(loginStrings.en.adminLogin, "Admin login");
  assert.equal(loginStrings.zh.adminLogin, "管理员登录");
  assert.equal(
    loginStrings.my.adminInvalid,
    "အသုံးပြုသူအမည် သို့မဟုတ် စကားဝှက် မမှန်ပါ။",
  );
  assert.equal(
    loginStrings.en.adminInvalid,
    "Username or password is incorrect.",
  );
  assert.equal(loginStrings.zh.adminInvalid, "用户名或密码不正确。");

  for (const locale of ["my", "en", "zh"] as const) {
    assert.equal("sendOtp" in loginStrings[locale], false);
    assert.equal("phoneLabel" in loginStrings[locale], false);
    assert.ok(loginStrings[locale].adminUsername.length > 0);
    assert.ok(loginStrings[locale].adminPassword.length > 0);
    assert.ok(loginStrings[locale].adminSubmit.length > 0);
  }
});
