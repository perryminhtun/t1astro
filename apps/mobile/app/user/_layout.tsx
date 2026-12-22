import { Stack } from "expo-router";

import { RequireRole } from "@/navigation/RequireRole";
import { colors } from "@/theme/colors";

export default function UserStackLayout() {
  return (
    <RequireRole role="user">
      <Stack
        screenOptions={{
          headerShown: true,
          headerTintColor: colors.gold,
          headerStyle: { backgroundColor: colors.navy },
          headerTitleStyle: { color: colors.gold, fontWeight: "700" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ title: "Profile" }} />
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
        <Stack.Screen
          name="marketplace"
          options={{ headerShown: false, title: "Marketplace" }}
        />
        <Stack.Screen
          name="subscription"
          options={{ headerShown: false, title: "Premium" }}
        />
      </Stack>
    </RequireRole>
  );
}
