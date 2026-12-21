import assert from "node:assert/strict";
import { test } from "node:test";

import {
  MYANMAR_ASTROLOGY_TERMS,
  TRANSLATION_SYSTEM_INSTRUCTION,
  hasLiveTranslationConfig,
  stubTranslate,
  translateChatText,
  translationLangFromClient,
  translationProviderId,
} from "./translationService.ts";

test("system instruction keeps Myanmar astrology terms natural", () => {
  for (const term of ["မွေးနံ", "ယတြာ", "ဇာတာခွင်", "ဒသာ"]) {
    assert.equal(
      TRANSLATION_SYSTEM_INSTRUCTION.includes(term),
      true,
      term,
    );
  }
  assert.equal(MYANMAR_ASTROLOGY_TERMS.includes("ယတြာ"), true);
});

test("no live key → stub provider (do not invent a secret)", () => {
  assert.equal(hasLiveTranslationConfig({ apiKey: "", apiUrl: "" }), false);
  assert.equal(translationProviderId({}), "stub");
  assert.equal(
    hasLiveTranslationConfig({
      apiKey: "present",
      apiUrl: "https://example.invalid/translate",
    }),
    true,
  );
});

test("client language maps to translation target; default my", () => {
  assert.equal(translationLangFromClient("en"), "en");
  assert.equal(translationLangFromClient("zh"), "zh-CN");
  assert.equal(translationLangFromClient("zh-CN"), "zh-CN");
  assert.equal(translationLangFromClient(undefined), "my");
});

test("stub keeps ယတြာ in English and Chinese output", () => {
  const source = "ယတြာ အတွက် ဖြူရောင် အဝတ် ဝတ်ဆင်ပါ";
  const en = stubTranslate(source, "my", "en");
  const zh = stubTranslate(source, "my", "zh-CN");
  assert.equal(en.includes("ယတြာ"), true);
  assert.equal(zh.includes("ယတြာ"), true);
});

test("translateChatText stub path returns preview fields and does not send", async () => {
  const result = await translateChatText(
    {
      text: "ယတြာ အတွက် ဖြူရောင် အဝတ် ဝတ်ဆင်ပါ",
      sourceLang: "my",
      targetLang: "en",
    },
    { apiKey: "", apiUrl: "" },
  );
  assert.equal(result.provider, "stub");
  assert.equal(result.originalLang, "my");
  assert.equal(result.translatedLang, "en");
  assert.equal(result.originalText.includes("ယတြာ"), true);
  assert.equal(result.translatedText.includes("ယတြာ"), true);
  assert.equal(result.systemInstruction, TRANSLATION_SYSTEM_INSTRUCTION);
});

test("same-language stub is identity", async () => {
  const result = await translateChatText(
    { text: "မင်္ဂလာပါ", sourceLang: "my", targetLang: "my" },
    {},
  );
  assert.equal(result.translatedText, "မင်္ဂလာပါ");
});
