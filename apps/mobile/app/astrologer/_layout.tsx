import { Stack } from "expo-router";

import { RequireRole } from "@/navigation/RequireRole";

export default function AstrologerStackLayout() {
  return (
    <RequireRole role="astrologer">
      <Stack screenOptions={{ headerShown: true, headerTintColor: "#0f6a5a" }}>
        <Stack.Screen name="index" options={{ title: "Astrologer" }} />
        <Stack.Screen
          name="dashboard"
          options={{ title: "AstrologerDashboardScreen" }}
        />
        <Stack.Screen
          name="pending"
          options={{ title: "AstrologerPendingScreen" }}
        />
        <Stack.Screen name="apply" options={{ title: "Apply (placeholder)" }} />
      </Stack>
    </RequireRole>
  );
}
