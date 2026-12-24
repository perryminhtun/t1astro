import assert from "node:assert/strict";
import { test } from "node:test";

import { findMyanmarPlace, searchMyanmarPlaces } from "./myanmarPlaces.ts";

test("Yangon lookup fills bundled coordinates", () => {
  const place = findMyanmarPlace("Yangon");
  assert.ok(place);
  assert.equal(place?.latitude, 16.8409);
  assert.equal(place?.longitude, 96.1735);
  const my = findMyanmarPlace("ရန်ကုန်");
  assert.equal(my?.id, "yangon");
});

test("place search matches Burmese and English prefixes", () => {
  const hits = searchMyanmarPlaces("မန္တ");
  assert.equal(hits[0]?.id, "mandalay");
  const en = searchMyanmarPlaces("mand");
  assert.equal(en[0]?.id, "mandalay");
});
