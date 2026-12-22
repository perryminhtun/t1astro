import assert from "node:assert/strict";
import { test } from "node:test";

import {
  assignPublicSlugOnApproval,
  getApprovedPublicSlug,
  resetApprovedAstrologerSlugs,
} from "./astrologerService.ts";
import { getPublicAstrologerBySlug } from "./publicAstrologerService.ts";

test("approved marketplace slug resolves to a public profile", () => {
  const profile = getPublicAstrologerBySlug("saya-min-htet");
  assert.ok(profile);
  assert.equal(profile?.displayName, "Saya Min Htet");
  assert.equal(profile?.publicSlug, "saya-min-htet");
  assert.equal(profile?.verified, true);
});

test("pending directory row has no public profile", () => {
  assert.equal(getPublicAstrologerBySlug("saya-pending-dir"), null);
});

test("dashboard fixture slug opens the approved public profile", () => {
  const profile = getPublicAstrologerBySlug("saya-approved");
  assert.ok(profile);
  assert.equal(profile?.displayName, "Saya Approved");
});

test("approval assigns a unique slug; collisions get a suffix", () => {
  resetApprovedAstrologerSlugs();
  const first = assignPublicSlugOnApproval("user-a", "Saya Min Htet");
  assert.equal(first, "saya-min-htet-2");
  const second = assignPublicSlugOnApproval("user-b", "Saya Min Htet");
  assert.equal(second, "saya-min-htet-3");
  assert.equal(getApprovedPublicSlug("user-a"), "saya-min-htet-2");
  resetApprovedAstrologerSlugs();
});
