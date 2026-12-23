import assert from "node:assert/strict";
import { test } from "node:test";

import {
  decodedSlipBytes,
  normalizeSlipMime,
  slipFitsApiLimit,
  stripSlipBase64,
} from "./slip.ts";

const TINY_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

test("slip helpers accept the screenshot transaction image payload shape", () => {
  assert.equal(normalizeSlipMime("image/jpg", "18519.jpg"), "image/jpeg");
  assert.equal(normalizeSlipMime(null, "18519.jpg"), "image/jpeg");
  assert.equal(stripSlipBase64(`data:image/png;base64,${TINY_PNG}`), TINY_PNG);
  assert.equal(slipFitsApiLimit(TINY_PNG), true);
  assert.ok(decodedSlipBytes(TINY_PNG) > 0);
});

test("oversized slip base64 is rejected by the API limit", () => {
  const oversized = Buffer.alloc(1_500_001, 1).toString("base64");
  assert.equal(slipFitsApiLimit(oversized), false);
});
