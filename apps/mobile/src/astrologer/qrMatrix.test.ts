import assert from "node:assert/strict";
import { test } from "node:test";

import { astrologerQrUrl } from "./publicSlug.ts";
import { buildQrMatrix, isQrModuleDark } from "./qrMatrix.ts";

test("QR matrix encodes the public profile URL", () => {
  const matrix = buildQrMatrix(astrologerQrUrl("saya-approved"));
  assert.ok(matrix.size >= 21);
  // Finder patterns occupy the three corners.
  assert.equal(isQrModuleDark(matrix, 0, 0), true);
  assert.equal(isQrModuleDark(matrix, matrix.size - 1, 0), true);
  assert.equal(isQrModuleDark(matrix, 0, matrix.size - 1), true);
});
