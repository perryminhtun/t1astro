import assert from "node:assert/strict";
import { test } from "node:test";

import {
  DEV_API_URL,
  PRODUCTION_API_URL,
  resolveApiBaseUrl,
} from "./api.ts";

test("release builds use the public Astro API when env is empty", () => {
  assert.equal(
    resolveApiBaseUrl({ envUrl: "", isDev: false }),
    PRODUCTION_API_URL,
  );
});

test("release builds replace a loopback API URL with the public host", () => {
  assert.equal(
    resolveApiBaseUrl({
      envUrl: "http://127.0.0.1:4010",
      isDev: false,
    }),
    PRODUCTION_API_URL,
  );
  assert.equal(
    resolveApiBaseUrl({ envUrl: "http://localhost:4010", isDev: false }),
    PRODUCTION_API_URL,
  );
});

test("release builds keep an explicit public API URL", () => {
  assert.equal(
    resolveApiBaseUrl({
      envUrl: "https://api-astro.t1system.uk/",
      isDev: false,
    }),
    PRODUCTION_API_URL,
  );
});

test("dev builds may use loopback", () => {
  assert.equal(resolveApiBaseUrl({ envUrl: "", isDev: true }), DEV_API_URL);
  assert.equal(
    resolveApiBaseUrl({ envUrl: "http://127.0.0.1:4010", isDev: true }),
    DEV_API_URL,
  );
});
