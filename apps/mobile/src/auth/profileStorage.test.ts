import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import {
  loadUserProfile,
  mergeSavedProfile,
  profileStorageKey,
  saveUserProfile,
  setProfileStorageBackendForTests,
  type ProfileStorageBackend,
} from "./profileStorage.ts";

function memoryBackend(): ProfileStorageBackend {
  const store = new Map<string, string>();
  return {
    async getItem(key) {
      return store.get(key) ?? null;
    },
    async setItem(key, value) {
      store.set(key, value);
    },
  };
}

afterEach(() => {
  setProfileStorageBackendForTests(null);
});

test("saved profile reloads for the same identity and stays isolated", async () => {
  setProfileStorageBackendForTests(memoryBackend());

  await saveUserProfile("identity:google", {
    name: "Su Su",
    dobDay: 27,
    dobMonth: 11,
    dobYear: 1977,
    birthTime: "08:30",
    birthCity: "Yangon",
  });
  await saveUserProfile("identity:phone:+959111111111", {
    name: "Ko Ko",
    dobDay: 15,
    dobMonth: 3,
    dobYear: 1995,
    birthTime: null,
    birthCity: "Mandalay",
  });

  const google = await loadUserProfile("identity:google");
  const phone = await loadUserProfile("identity:phone:+959111111111");
  const otherPhone = await loadUserProfile("identity:phone:+959222222222");

  assert.equal(google?.name, "Su Su");
  assert.equal(google?.birthCity, "Yangon");
  assert.equal(phone?.name, "Ko Ko");
  assert.equal(phone?.birthCity, "Mandalay");
  assert.equal(otherPhone, null);
  assert.notEqual(
    profileStorageKey("identity:google"),
    profileStorageKey("identity:phone:+959111111111"),
  );
});

test("placeholder names are not restored as a saved profile name", async () => {
  setProfileStorageBackendForTests(memoryBackend());
  await saveUserProfile("identity:google", {
    name: "Google User",
    dobDay: 1,
    dobMonth: 1,
    dobYear: 2000,
    birthTime: null,
    birthCity: null,
  });
  const loaded = await loadUserProfile("identity:google");
  assert.equal(loaded?.name, "");
  assert.equal(loaded?.dobYear, 2000);
});

test("mergeSavedProfile fills session fields from storage", () => {
  const merged = mergeSavedProfile(
    {
      displayName: "Google User",
      dobDay: null,
      dobMonth: null,
      dobYear: null,
      birthTime: null,
      birthCity: null,
      onboardingComplete: false,
    },
    {
      name: "Aung Aung",
      dobDay: 9,
      dobMonth: 8,
      dobYear: 1990,
      birthTime: "14:15",
      birthCity: "Mandalay",
    },
  );
  assert.equal(merged.displayName, "Aung Aung");
  assert.equal(merged.dobDay, 9);
  assert.equal(merged.birthTime, "14:15");
  assert.equal(merged.birthCity, "Mandalay");
  assert.equal(merged.onboardingComplete, true);
});
