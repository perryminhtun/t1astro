/**
 * Mobile API base URL. Production sideload builds talk to the public
 * Astro API host. Loopback is allowed only in development.
 */

export const PRODUCTION_API_URL = "https://api-astro.t1system.uk";
export const DEV_API_URL = "http://127.0.0.1:4010";

const LOOPBACK_HOST =
  /^(https?:\/\/)?(127\.0\.0\.1|localhost|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/|$)/i;

export function normalizeApiBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function isLoopbackApiUrl(url: string): boolean {
  return LOOPBACK_HOST.test(url.trim());
}

export function resolveApiBaseUrl(options: {
  envUrl?: string | null;
  isDev: boolean;
}): string {
  const fromEnv = options.envUrl?.trim();
  if (fromEnv) {
    const normalized = normalizeApiBaseUrl(fromEnv);
    if (!options.isDev && isLoopbackApiUrl(normalized)) {
      return PRODUCTION_API_URL;
    }
    return normalized;
  }
  return options.isDev ? DEV_API_URL : PRODUCTION_API_URL;
}

export function getApiBaseUrl(): string {
  const isDev =
    typeof __DEV__ !== "undefined"
      ? __DEV__
      : process.env.NODE_ENV !== "production";
  return resolveApiBaseUrl({
    envUrl: process.env.EXPO_PUBLIC_API_URL,
    isDev,
  });
}
