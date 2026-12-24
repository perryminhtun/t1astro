import assert from "node:assert/strict";
import { test } from "node:test";

import {
  AdminLoginError,
  loginAdminWithPassword,
} from "./adminLogin.ts";
import {
  clearAdminAccessToken,
  getAdminAccessToken,
  setAdminAccessToken,
} from "./adminSession.ts";

test("admin login stores the server-issued session user", async () => {
  const result = await loginAdminWithPassword(
    "local-admin",
    "unused",
    async () =>
      new Response(
        JSON.stringify({
          token: "server-token",
          user: {
            id: "admin:local-admin",
            displayName: "local-admin",
            roles: ["admin"],
            primaryRole: "admin",
            onboardingComplete: true,
            astrologerStatus: "none",
          },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
  );
  assert.equal(result.token, "server-token");
  assert.equal(result.user.primaryRole, "admin");
});

test("wrong password maps to invalid_credentials", async () => {
  await assert.rejects(
    () =>
      loginAdminWithPassword(
        "local-admin",
        "wrong",
        async () =>
          new Response(JSON.stringify({ error: "invalid_credentials" }), {
            status: 401,
            headers: { "content-type": "application/json" },
          }),
      ),
    (error: unknown) =>
      error instanceof AdminLoginError && error.code === "invalid_credentials",
  );
});

test("admin access token helper keeps and clears the session token", () => {
  setAdminAccessToken("server-token");
  assert.equal(getAdminAccessToken(), "server-token");
  clearAdminAccessToken();
  assert.equal(getAdminAccessToken(), null);
});
