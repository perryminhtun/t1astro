import assert from "node:assert/strict";
import { test } from "node:test";

import { isAstrologerStatus, resolvePrimaryRole } from "./roles.js";

test("resolvePrimaryRole uses server primary when present in roles", () => {
  assert.equal(
    resolvePrimaryRole(["user", "investor"], "investor"),
    "investor",
  );
});

test("resolvePrimaryRole ignores primary not in roles", () => {
  assert.equal(resolvePrimaryRole(["user"], "admin"), "user");
});

test("resolvePrimaryRole priority admin > investor > astrologer > user", () => {
  assert.equal(
    resolvePrimaryRole(["user", "astrologer", "investor", "admin"]),
    "admin",
  );
  assert.equal(resolvePrimaryRole(["user", "astrologer", "investor"]), "investor");
  assert.equal(resolvePrimaryRole(["user", "astrologer"]), "astrologer");
  assert.equal(resolvePrimaryRole(["user"]), "user");
});

test("resolvePrimaryRole defaults empty to user", () => {
  assert.equal(resolvePrimaryRole([]), "user");
  assert.equal(resolvePrimaryRole(null), "user");
});

test("isAstrologerStatus accepts suspended", () => {
  assert.equal(isAstrologerStatus("suspended"), true);
  assert.equal(isAstrologerStatus("approved"), true);
  assert.equal(isAstrologerStatus("bogus"), false);
});
