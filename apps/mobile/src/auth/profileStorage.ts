import { realDisplayName } from "./displayName";

export type SavedUserProfile = {
  name: string;
  dobDay: number | null;
  dobMonth: number | null;
  dobYear: number | null;
  birthTime: string | null;
  birthCity: string | null;
};

export type ProfileStorageBackend = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

const KEY_PREFIX = "t1astro.userProfile.v1.";

const memory = new Map<string, string>();

const memoryBackend: ProfileStorageBackend = {
  async getItem(key) {
    return memory.get(key) ?? null;
  },
  async setItem(key, value) {
    memory.set(key, value);
  },
};

function webBackend(): ProfileStorageBackend | null {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return null;
    return {
      async getItem(key) {
        return storage.getItem(key);
      },
      async setItem(key, value) {
        storage.setItem(key, value);
      },
    };
  } catch {
    return null;
  }
}

let backendOverride: ProfileStorageBackend | null = null;
let nativeBackend: ProfileStorageBackend | null = null;

async function resolveBackend(): Promise<ProfileStorageBackend> {
  if (backendOverride) return backendOverride;
  const web = webBackend();
  if (web) return web;
  if (nativeBackend) return nativeBackend;
  try {
    const mod = await import("@react-native-async-storage/async-storage");
    nativeBackend = mod.default;
    return nativeBackend;
  } catch {
    return memoryBackend;
  }
}

export function profileStorageKey(identityId: string): string {
  return `${KEY_PREFIX}${identityId}`;
}

export function setProfileStorageBackendForTests(
  backend: ProfileStorageBackend | null,
): void {
  backendOverride = backend;
}

function asFiniteInt(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asNullableString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function parseSavedUserProfile(raw: string | null): SavedUserProfile | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedUserProfile>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      name: realDisplayName(typeof parsed.name === "string" ? parsed.name : ""),
      dobDay: asFiniteInt(parsed.dobDay),
      dobMonth: asFiniteInt(parsed.dobMonth),
      dobYear: asFiniteInt(parsed.dobYear),
      birthTime: asNullableString(parsed.birthTime),
      birthCity: asNullableString(parsed.birthCity),
    };
  } catch {
    return null;
  }
}

export async function loadUserProfile(
  identityId: string,
): Promise<SavedUserProfile | null> {
  if (!identityId) return null;
  const backend = await resolveBackend();
  return parseSavedUserProfile(await backend.getItem(profileStorageKey(identityId)));
}

export async function saveUserProfile(
  identityId: string,
  profile: SavedUserProfile,
): Promise<void> {
  if (!identityId) return;
  const backend = await resolveBackend();
  const payload: SavedUserProfile = {
    name: realDisplayName(profile.name),
    dobDay: profile.dobDay,
    dobMonth: profile.dobMonth,
    dobYear: profile.dobYear,
    birthTime: asNullableString(profile.birthTime),
    birthCity: asNullableString(profile.birthCity),
  };
  await backend.setItem(profileStorageKey(identityId), JSON.stringify(payload));
}

export function profileFromSessionUser(user: {
  displayName?: string | null;
  dobDay?: number | null;
  dobMonth?: number | null;
  dobYear?: number | null;
  birthTime?: string | null;
  birthCity?: string | null;
}): SavedUserProfile {
  return {
    name: realDisplayName(user.displayName),
    dobDay: user.dobDay ?? null,
    dobMonth: user.dobMonth ?? null,
    dobYear: user.dobYear ?? null,
    birthTime: asNullableString(user.birthTime),
    birthCity: asNullableString(user.birthCity),
  };
}

export function mergeSavedProfile<T extends {
  displayName: string;
  dobDay?: number | null;
  dobMonth?: number | null;
  dobYear?: number | null;
  birthTime?: string | null;
  birthCity?: string | null;
  onboardingComplete?: boolean;
}>(user: T, saved: SavedUserProfile | null): T {
  const fallbackName = realDisplayName(user.displayName);
  if (!saved) {
    return { ...user, displayName: fallbackName };
  }
  const name = realDisplayName(saved.name) || fallbackName;
  const dobDay = saved.dobDay ?? user.dobDay ?? null;
  const dobMonth = saved.dobMonth ?? user.dobMonth ?? null;
  const dobYear = saved.dobYear ?? user.dobYear ?? null;
  return {
    ...user,
    displayName: name,
    dobDay,
    dobMonth,
    dobYear,
    birthTime: saved.birthTime ?? user.birthTime ?? null,
    birthCity: saved.birthCity ?? user.birthCity ?? null,
    onboardingComplete:
      user.onboardingComplete ||
      Boolean(name && dobDay != null && dobMonth != null && dobYear != null),
  };
}
