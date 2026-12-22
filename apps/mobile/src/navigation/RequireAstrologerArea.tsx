import { evaluatePlatformAccess } from "@t1astro/shared";
import { Redirect } from "expo-router";
import type { ReactNode } from "react";

import { useAuth } from "@/auth/AuthContext";
import { homeHrefForRole } from "@/navigation/roleHome";
import { useClientSurface } from "@/navigation/useClientSurface";

/**
 * Astrologer stack: approved astrologers, plus a signed-in user opening
 * registration or pending. Users stay on the user role until they submit.
 */
export function RequireAstrologerArea({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const surface = useClientSurface();

  if (!session) {
    return <Redirect href="/login" />;
  }

  const role = session.primaryRole;
  if (role !== "astrologer" && role !== "user") {
    return (
      <Redirect
        href={homeHrefForRole(role, {
          onboardingComplete: session.user.onboardingComplete,
          astrologerStatus: session.user.astrologerStatus,
        })}
      />
    );
  }

  const access = evaluatePlatformAccess(role, surface);
  if (!access.allowed) {
    return <Redirect href="/use-mobile-app" />;
  }

  return <>{children}</>;
}
