/**
 * Platform Access Policy (owner requirement).
 *
 * - role `user`: native phone app and web browser. Native tablet still shows
 *   "Please use the T1 Astro Mobile App". Web is required so calculator,
 *   profile, subscription, and astrologer registration work in a browser.
 * - role `astrologer`: phone, tablet, and web browser (astro.t1system.uk).
 *   Tablet + browser use a split workspace.
 * - `investor` and `admin`: unspecified by the owner — keep current access
 *   (all surfaces). Do not lock them out.
 */

import type { AppRole } from "./roles.js";

export const USER_MOBILE_APP_ONLY_MESSAGE =
  "Please use the T1 Astro Mobile App";

export type ClientSurface = "phone" | "tablet" | "web";

export type PlatformAccessDecision =
  | {
      allowed: true;
      /** Astrologer chat/workspace chrome. Phone = stacked; tablet/web = split. */
      astrologerLayout: "phone" | "split";
    }
  | {
      allowed: false;
      reason: "user_mobile_app_only";
      message: typeof USER_MOBILE_APP_ONLY_MESSAGE;
    };

export type DetectSurfaceInput = {
  /** React Native `Platform.OS` (`web` | `ios` | `android` | …). */
  os: string;
  /** iPad (and similar) flag when the runtime exposes it. */
  isPad?: boolean;
  /** min(width, height) in density-independent pixels. */
  shortestSideDp?: number;
};

/** Native tablets typically have a shortest side of at least 600 dp. */
export const TABLET_SHORTEST_SIDE_DP = 600;

/**
 * Classify the runtime surface.
 * Any `web` OS is a browser, including a phone-sized browser window.
 */
export function detectClientSurface(input: DetectSurfaceInput): ClientSurface {
  if (input.os === "web") return "web";
  if (input.isPad) return "tablet";
  if ((input.shortestSideDp ?? 0) >= TABLET_SHORTEST_SIDE_DP) return "tablet";
  return "phone";
}

/**
 * Role × surface gate. Investor and admin stay allowed on every surface
 * because the owner did not specify a restriction.
 */
export function evaluatePlatformAccess(
  role: AppRole,
  surface: ClientSurface,
): PlatformAccessDecision {
  if (role === "user") {
    if (surface === "phone" || surface === "web") {
      return { allowed: true, astrologerLayout: "phone" };
    }
    return {
      allowed: false,
      reason: "user_mobile_app_only",
      message: USER_MOBILE_APP_ONLY_MESSAGE,
    };
  }

  if (role === "astrologer") {
    const split = surface === "tablet" || surface === "web";
    return { allowed: true, astrologerLayout: split ? "split" : "phone" };
  }

  // investor | admin — unspecified; preserve current access.
  return { allowed: true, astrologerLayout: "phone" };
}

export function astrologerUsesSplitLayout(surface: ClientSurface): boolean {
  const decision = evaluatePlatformAccess("astrologer", surface);
  return decision.allowed && decision.astrologerLayout === "split";
}
