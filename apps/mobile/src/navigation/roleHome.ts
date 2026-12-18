import type { AppRole, AstrologerStatus } from "@t1astro/shared";
import type { Href } from "expo-router";

/**
 * Map server-verified primary role (+ astrologer_status) to the first route
 * in that role's stack.
 */
export function homeHrefForRole(
  role: AppRole,
  opts?: {
    onboardingComplete?: boolean;
    astrologerStatus?: AstrologerStatus | null;
  },
): Href {
  switch (role) {
    case "admin":
      return "/admin";
    case "investor":
      return "/investor";
    case "astrologer": {
      const status = opts?.astrologerStatus ?? "none";
      if (status === "approved") return "/astrologer/dashboard";
      if (status === "pending") return "/astrologer/pending";
      return "/astrologer/apply";
    }
    case "user":
    default:
      if (opts?.onboardingComplete === false) {
        return "/user/onboarding-step1";
      }
      return "/user";
  }
}
