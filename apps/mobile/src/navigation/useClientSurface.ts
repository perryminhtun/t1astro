import {
  detectClientSurface,
  evaluatePlatformAccess,
  type ClientSurface,
  type PlatformAccessDecision,
} from "@t1astro/shared";
import { useMemo } from "react";
import { Platform, useWindowDimensions } from "react-native";

import { useAuth } from "@/auth/AuthContext";

function nativeIsPad(): boolean {
  return (
    Platform.OS === "ios" &&
    Boolean((Platform as { isPad?: boolean }).isPad)
  );
}

/** Classify phone / tablet / web from the current runtime. */
export function useClientSurface(): ClientSurface {
  const { width, height } = useWindowDimensions();
  return useMemo(
    () =>
      detectClientSurface({
        os: Platform.OS,
        isPad: nativeIsPad(),
        shortestSideDp: Math.min(width, height),
      }),
    [width, height],
  );
}

export function usePlatformAccess(): {
  surface: ClientSurface;
  decision: PlatformAccessDecision | null;
} {
  const { session } = useAuth();
  const surface = useClientSurface();
  const decision = session
    ? evaluatePlatformAccess(session.primaryRole, surface)
    : null;
  return { surface, decision };
}
