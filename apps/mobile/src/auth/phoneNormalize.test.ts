import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isValidMyanmarMobile,
  normalizeMyanmarPhone,
  phoneForOtpSubmit,
  sanitizePhoneDraft,
} from "./phoneNormalize.ts";

test("local 09 numbers become +959 E.164", () => {
  assert.equal(normalizeMyanmarPhone("09123456789"), "+959123456789");
  assert.equal(normalizeMyanmarPhone("09 123 456 789"), "+959123456789");
});

test("numbers that start with 9 gain the Myanmar country code", () => {
  assert.equal(normalizeMyanmarPhone("9123456789"), "+959123456789");
});

test("+959 numbers stay in E.164 form", () => {
  assert.equal(normalizeMyanmarPhone("+959123456789"), "+959123456789");
  assert.equal(normalizeMyanmarPhone("959123456789"), "+959123456789");
});

test("a leading 09 after the +959 prefix does not break the number", () => {
  assert.equal(normalizeMyanmarPhone("+95909123456789"), "+959123456789");
  assert.equal(sanitizePhoneDraft("+95909123456789"), "+959123456789");
});

test("OTP submit falls back only when the field is empty or prefix-only", () => {
  assert.equal(phoneForOtpSubmit(""), "+959000000000");
  assert.equal(phoneForOtpSubmit("+959"), "+959000000000");
  assert.equal(phoneForOtpSubmit("09123456789"), "+959123456789");
});

test("Myanmar mobile validation accepts E.164 and local forms", () => {
  assert.equal(isValidMyanmarMobile("+959791112802"), true);
  assert.equal(isValidMyanmarMobile("09791112802"), true);
  assert.equal(isValidMyanmarMobile(""), false);
  assert.equal(isValidMyanmarMobile("+959"), false);
  assert.equal(isValidMyanmarMobile("123"), false);
});
