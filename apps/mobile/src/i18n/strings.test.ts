import assert from "node:assert/strict";
import { test } from "node:test";

import { localeSwitchLabel, strings } from "./strings.ts";

test("empty greeting has no fake name", () => {
  assert.equal(strings.my.greeting(""), "မင်္ဂလာပါ");
  assert.equal(strings.en.greeting(""), "Hello");
  assert.equal(strings.zh.greeting(""), "你好");
  assert.equal(strings.my.greeting("Su Su"), "မင်္ဂလာပါ Su Su…");
});

test("name placeholders stay localized", () => {
  assert.equal(strings.my.namePlaceholder, "နာမည် ထည့်ပါ");
  assert.equal(strings.en.namePlaceholder, "Enter name");
  assert.equal(strings.zh.namePlaceholder, "输入姓名");
});

test("language switcher shows 中文 instead of ZH", () => {
  assert.equal(localeSwitchLabel("my"), "MY");
  assert.equal(localeSwitchLabel("en"), "EN");
  assert.equal(localeSwitchLabel("zh"), "中文");
});

test("Myanmar marketplace labels use the requested copy", () => {
  assert.equal(strings.my.marketplaceTitle, "ဗေဒင်ဆရာများ");
  assert.equal(strings.my.navMarketplace, "ဆရာများ");
  assert.equal(strings.my.phase2Hook, "ဗေဒင်ဆရာများ ကြည့်ရန် →");
  assert.equal(strings.en.marketplaceTitle, "Astrologer Marketplace");
  assert.equal(strings.zh.marketplaceTitle, "占星师市场");
});
