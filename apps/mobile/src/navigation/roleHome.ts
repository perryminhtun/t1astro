import type { AppRole, AstrologerStatus } from "@t1astro/shared";
import type { Href } from "expo-router";

/**
 * Map server-verified primary role (+ astrologer_status) to the first route
 * in that role's stack.
 *
 * Users always land on calculator-first home (D52) — name/DOB collected
 * inline when missing; no separate onboarding hub redirect.
 */
export function homeHrefForRole(
  role: AppRole,
  opts?: {
    onboardingComplete?: boolean;
    astrologerStatus?: AstrologerStatus | null;
  },
): Href {
  void opts?.onboardingComplete;
  switch (role) {
    case "admin":
      return "/admin";
    case "investor":
      return "/investor";
    case "astrologer": {
      const status = opts?.astrologerStatus ?? "none";
      if (status === "approved") return "/astrologer/dashboard";
      if (status === "pending") return "/astrologer/pending";
      if (status === "suspended") return "/astrologer/suspended";
      // rejected / none → registration form
      return "/astrologer/register";
    }
    case "user":
    default:
      return "/user";
  }
}
