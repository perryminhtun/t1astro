import type { AppRole } from "@t1astro/shared";
import { Redirect } from "expo-router";
import type { ReactNode } from "react";

import { useAuth } from "@/auth/AuthContext";
import { homeHrefForRole } from "@/navigation/roleHome";

/** Guard a role stack: logout -> login; wrong role -> that role's home. */
export function RequireRole({
  role,
  children,
}: {
  role: AppRole;
  children: ReactNode;
}) {
  const { session } = useAuth();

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

  return <>{children}</>;
}
