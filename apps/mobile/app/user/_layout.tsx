import { Stack } from "expo-router";

import { RequireRole } from "@/navigation/RequireRole";

export default function UserStackLayout() {
  return (
    <RequireRole role="user">
      <Stack screenOptions={{ headerShown: true, headerTintColor: "#0f6a5a" }}>
        <Stack.Screen
          name="index"
          options={{ title: "UserCalculatorHomeScreen" }}
        />
        <Stack.Screen
          name="onboarding-step1"
          options={{ title: "Onboarding Step 1" }}
        />
        <Stack.Screen
          name="onboarding-step2"
          options={{ title: "Onboarding Step 2" }}
        />
        <Stack.Screen
          name="quick-calculator"
          options={{ title: "Quick Calculator" }}
        />
        <Stack.Screen name="result" options={{ title: "Result" }} />
        <Stack.Screen name="share-card" options={{ title: "Share Card" }} />
        <Stack.Screen name="phase2-hub" options={{ title: "Phase 2 Hub" }} />
      </Stack>
    </RequireRole>
  );
}
