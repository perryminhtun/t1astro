import assert from "node:assert/strict";
import { test } from "node:test";

import {
  USER_MOBILE_APP_ONLY_MESSAGE,
  astrologerUsesSplitLayout,
  detectClientSurface,
  evaluatePlatformAccess,
} from "./platformAccess.js";

test("detectClientSurface: any web runtime is a browser", () => {
  assert.equal(detectClientSurface({ os: "web", shortestSideDp: 390 }), "web");
  assert.equal(detectClientSurface({ os: "web", shortestSideDp: 1200 }), "web");
});

test("detectClientSurface: native phone vs tablet", () => {
  assert.equal(
    detectClientSurface({ os: "ios", isPad: false, shortestSideDp: 390 }),
    "phone",
  );
  assert.equal(
    detectClientSurface({ os: "ios", isPad: true, shortestSideDp: 768 }),
    "tablet",
  );
  assert.equal(
    detectClientSurface({ os: "android", shortestSideDp: 800 }),
    "tablet",
  );
});

test("user is allowed on the phone app and web browser", () => {
  for (const surface of ["phone", "web"] as const) {
    const allowed = evaluatePlatformAccess("user", surface);
    assert.equal(allowed.allowed, true, surface);
  }

  const denied = evaluatePlatformAccess("user", "tablet");
  assert.equal(denied.allowed, false);
  if (!denied.allowed) {
    assert.equal(denied.message, USER_MOBILE_APP_ONLY_MESSAGE);
    assert.equal(denied.reason, "user_mobile_app_only");
  }
});

test("astrologer may use phone, tablet, and web; split on tablet/web", () => {
  const phone = evaluatePlatformAccess("astrologer", "phone");
  assert.equal(phone.allowed, true);
  if (phone.allowed) assert.equal(phone.astrologerLayout, "phone");

  for (const surface of ["tablet", "web"] as const) {
    const ok = evaluatePlatformAccess("astrologer", surface);
    assert.equal(ok.allowed, true);
    if (ok.allowed) assert.equal(ok.astrologerLayout, "split");
    assert.equal(astrologerUsesSplitLayout(surface), true);
  }
  assert.equal(astrologerUsesSplitLayout("phone"), false);
});

test("investor and admin keep access on every surface", () => {
  for (const role of ["investor", "admin"] as const) {
    for (const surface of ["phone", "tablet", "web"] as const) {
      const decision = evaluatePlatformAccess(role, surface);
      assert.equal(decision.allowed, true, `${role} on ${surface}`);
    }
  }
});
