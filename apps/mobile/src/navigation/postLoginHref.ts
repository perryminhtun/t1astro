import type { AppRole, AstrologerStatus, ClientSurface } from "@t1astro/shared";
import { evaluatePlatformAccess } from "@t1astro/shared";
import type { Href } from "expo-router";

import { homeHrefForRole } from "./roleHome";

/** After auth: user on native tablet → mobile-app notice; phone and web keep role home. */
export function postLoginHref(
  role: AppRole,
  surface: ClientSurface,
  opts?: {
    onboardingComplete?: boolean;
    astrologerStatus?: AstrologerStatus | null;
  },
): Href {
  const access = evaluatePlatformAccess(role, surface);
  if (!access.allowed) {
    return "/use-mobile-app";
  }
  return homeHrefForRole(role, opts);
}
