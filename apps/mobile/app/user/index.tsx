import { Redirect } from "expo-router";

import { useAuth } from "@/auth/AuthContext";
import { NavLink } from "@/components/NavLink";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

/** UserCalculatorHomeScreen — Quick Calculator, Result, Share Card, Phase 2 hub. */
export default function UserCalculatorHomeScreen() {
  const { session } = useAuth();

  if (session && session.user.onboardingComplete === false) {
    return <Redirect href="/user/onboarding-step1" />;
  }

  return (
    <PlaceholderScreen
      title="UserCalculatorHomeScreen"
      subtitle="Phase 1 hub: Quick Calculator → Result → Share Card. Phase 2 marketplace entry is a stub."
    >
      <NavLink href="/user/quick-calculator" label="Quick Calculator" />
      <NavLink href="/user/result" label="Result (placeholder)" />
      <NavLink href="/user/share-card" label="Share Card (placeholder)" />
      <NavLink href="/user/phase2-hub" label="Phase 2 hub (placeholder)" />
      <NavLink
        href="/user/onboarding-step1"
        label="Re-open onboarding Step 1 (nav hook)"
      />
    </PlaceholderScreen>
  );
}
