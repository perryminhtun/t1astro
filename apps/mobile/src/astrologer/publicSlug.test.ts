import assert from "node:assert/strict";
import { test } from "node:test";

import {
  allocatePublicSlug,
  astrologerQrUrl,
  canShowAstrologerQr,
  isPublicSlug,
  slugifyDisplayName,
} from "./publicSlug.ts";
import {
  getLastPublicProfileVisit,
  recordPublicProfileVisit,
  resetPublicProfileVisits,
} from "./profileVisit.ts";

test("slugify Saya Min Htet → saya-min-htet", () => {
  assert.equal(slugifyDisplayName("Saya Min Htet"), "saya-min-htet");
  assert.equal(slugifyDisplayName("  Daw  Khin Su "), "daw-khin-su");
});

test("non-latin names fall back to astrologer", () => {
  assert.equal(slugifyDisplayName("ဆရာ မင်း"), "astrologer");
});

test("collisions get a numeric suffix", () => {
  assert.equal(allocatePublicSlug("Saya Min Htet", []), "saya-min-htet");
  assert.equal(
    allocatePublicSlug("Saya Min Htet", ["saya-min-htet"]),
    "saya-min-htet-2",
  );
  assert.equal(
    allocatePublicSlug("Saya Min Htet", [
      "saya-min-htet",
      "saya-min-htet-2",
    ]),
    "saya-min-htet-3",
  );
});

test("QR URL uses the specified public host and src=qr", () => {
  assert.equal(
    astrologerQrUrl("saya-min-htet"),
    "https://astro.t1system.uk/a/saya-min-htet?src=qr",
  );
});

test("QR shows only for approved + valid slug", () => {
  assert.equal(canShowAstrologerQr("approved", "saya-min-htet"), true);
  assert.equal(canShowAstrologerQr("pending", "saya-min-htet"), false);
  assert.equal(canShowAstrologerQr("suspended", "saya-min-htet"), false);
  assert.equal(canShowAstrologerQr("rejected", "saya-min-htet"), false);
  assert.equal(canShowAstrologerQr("none", "saya-min-htet"), false);
  assert.equal(canShowAstrologerQr("approved", null), false);
  assert.equal(canShowAstrologerQr("approved", ""), false);
  assert.equal(isPublicSlug("saya-min-htet"), true);
  assert.equal(isPublicSlug("Saya Min"), false);
});

test("records src=qr on public profile visit", () => {
  resetPublicProfileVisits();
  recordPublicProfileVisit("saya-min-htet", "qr");
  const last = getLastPublicProfileVisit();
  assert.equal(last?.publicSlug, "saya-min-htet");
  assert.equal(last?.src, "qr");
});
