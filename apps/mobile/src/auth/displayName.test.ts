import assert from "node:assert/strict";
import { test } from "node:test";

import { isPlaceholderDisplayName, realDisplayName } from "./displayName.ts";

test("placeholder auth labels are not real names", () => {
  assert.equal(isPlaceholderDisplayName("Google User"), true);
  assert.equal(isPlaceholderDisplayName("Phone User"), true);
  assert.equal(isPlaceholderDisplayName("  "), true);
  assert.equal(realDisplayName("Google User"), "");
  assert.equal(realDisplayName("မောင်မောင်"), "မောင်မောင်");
});
