import type { AppRole } from "@t1astro/shared";
import { evaluatePlatformAccess } from "@t1astro/shared";
import { Redirect } from "expo-router";
import type { ReactNode } from "react";

import { useAuth } from "@/auth/AuthContext";
import { homeHrefForRole } from "@/navigation/roleHome";
import { useClientSurface } from "@/navigation/useClientSurface";

/** Guard a role stack: logout -> login; wrong role -> that role's home. */
export function RequireRole({
  role,
  children,
}: {
  role: AppRole;
  children: ReactNode;
}) {
  const { session } = useAuth();
  const surface = useClientSurface();

  if (!session) {
    return <Redirect href="/login" />;
  }

  if (session.primaryRole !== role) {
    return (
      <Redirect
        href={homeHrefForRole(session.primaryRole, {
          onboardingComplete: session.user.onboardingComplete,
          astrologerStatus: session.user.astrologerStatus,
        })}
      />
    );
  }

  const access = evaluatePlatformAccess(session.primaryRole, surface);
  if (!access.allowed) {
    return <Redirect href="/use-mobile-app" />;
  }

  return <>{children}</>;
}
