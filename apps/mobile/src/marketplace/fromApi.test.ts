import assert from "node:assert/strict";
import { test } from "node:test";

import { mapPublicAstrologerList } from "./fromApi.ts";

test("marketplace mapper keeps approved listed rows and drops pending", () => {
  const listed = mapPublicAstrologerList([
    {
      id: "reg-1",
      name: "Saya Live List",
      status: "approved",
      listed: true,
      active: true,
      specialties: ["love"],
      languages: ["my"],
      sessionPriceMmk: 30000,
      registrationExpiresAt: new Date(Date.now() + 86400000).toISOString(),
    },
    {
      id: "reg-2",
      name: "Saya Pending",
      status: "pending",
      listed: false,
      active: false,
    },
  ]);
  assert.equal(listed.length, 1);
  assert.equal(listed[0]?.name, "Saya Live List");
});
