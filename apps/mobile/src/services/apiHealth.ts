import { getApiBaseUrl } from "@/config/api";

export type ApiHealth = {
  ok: boolean;
  service?: string;
  env?: string;
};

/** GET /healthz on the configured API host. */
export async function pingApiHealth(
  fetchImpl: typeof fetch = fetch,
): Promise<ApiHealth> {
  const response = await fetchImpl(`${getApiBaseUrl()}/healthz`);
  if (!response.ok) {
    return { ok: false };
  }
  const body = (await response.json()) as ApiHealth;
  return {
    ok: body.ok === true,
    service: body.service,
    env: body.env,
  };
}
