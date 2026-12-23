import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { hashAdminPassword } from "./adminAuth.js";
import { loadEnv } from "./config/env.js";
import { buildApp } from "./index.js";

const TEST_USERNAME = "local-admin";
const TEST_PASSWORD = randomBytes(12).toString("hex");
const TEST_SECRET = randomBytes(24).toString("hex");

async function testApp() {
  const dir = await mkdtemp(join(tmpdir(), "t1astro-admin-"));
  process.env.PAYMENT_STORE_PATH = join(dir, "payments.json");
  const passwordHash = await hashAdminPassword(TEST_PASSWORD);
  const env = loadEnv({
    NODE_ENV: "test",
    HOST: "127.0.0.1",
    PORT: "4010",
    DATABASE_URL: "postgres://t1astro_app:CHANGE_ME@127.0.0.1:5432/t1_astro",
    CORS_ORIGINS: "http://127.0.0.1:8081",
    JWT_ACCESS_SECRET: TEST_SECRET,
    ADMIN_USERNAME: TEST_USERNAME,
    ADMIN_PASSWORD_HASH: passwordHash,
  });
  const app = await buildApp(env);
  await app.ready();
  return app;
}

test("successful admin login issues a server session", async () => {
  const app = await testApp();
  try {
    const login = await app.inject({
      method: "POST",
      url: "/v1/auth/admin/login",
      payload: { username: TEST_USERNAME, password: TEST_PASSWORD },
    });
    assert.equal(login.statusCode, 200);
    const body = login.json() as {
      token?: string;
      user?: { roles?: string[]; primaryRole?: string };
    };
    assert.equal(typeof body.token, "string");
    assert.ok(body.token && body.token.length > 20);
    assert.deepEqual(body.user?.roles, ["admin"]);
    assert.equal(body.user?.primaryRole, "admin");

    const queue = await app.inject({
      method: "GET",
      url: "/v1/admin/astrologer-registrations",
      headers: { authorization: `Bearer ${body.token}` },
    });
    assert.equal(queue.statusCode, 200);
    const queueBody = queue.json() as { applications?: unknown[] };
    assert.equal(Array.isArray(queueBody.applications), true);
  } finally {
    await app.close();
  }
});

test("wrong admin password is rejected", async () => {
  const app = await testApp();
  try {
    const login = await app.inject({
      method: "POST",
      url: "/v1/auth/admin/login",
      payload: { username: TEST_USERNAME, password: "wrong-password" },
    });
    assert.equal(login.statusCode, 401);
    assert.deepEqual(login.json(), { error: "invalid_credentials" });
  } finally {
    await app.close();
  }
});

test("user session and role header are refused on admin routes", async () => {
  const app = await testApp();
  try {
    const noAuth = await app.inject({
      method: "GET",
      url: "/v1/admin/astrologer-registrations",
    });
    assert.equal(noAuth.statusCode, 403);
    assert.deepEqual(noAuth.json(), { error: "admin_required" });

    const roleHeader = await app.inject({
      method: "GET",
      url: "/v1/admin/astrologer-registrations",
      headers: { "x-t1astro-role": "admin" },
    });
    assert.equal(roleHeader.statusCode, 403);
    assert.deepEqual(roleHeader.json(), { error: "admin_required" });

    const userSession = await app.inject({
      method: "GET",
      url: "/v1/admin/astrologer-registrations",
      headers: {
        authorization: "Bearer user-session",
        "x-t1astro-role": "user",
      },
    });
    assert.equal(userSession.statusCode, 403);
    assert.deepEqual(userSession.json(), { error: "admin_required" });
  } finally {
    await app.close();
  }
});
