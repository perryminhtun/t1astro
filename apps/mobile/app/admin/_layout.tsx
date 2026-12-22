import { Stack } from "expo-router";

import { RequireRole } from "@/navigation/RequireRole";

export default function AdminStackLayout() {
  return (
    <RequireRole role="admin">
      <Stack screenOptions={{ headerShown: true, headerTintColor: "#0f6a5a" }}>
        <Stack.Screen name="index" options={{ title: "Admin" }} />
        <Stack.Screen
          name="astrologer-approvals"
          options={{ title: "Astrologer approvals" }}
        />
        <Stack.Screen
          name="weekly-payouts"
          options={{ title: "Weekly Payout Queue" }}
        />
        <Stack.Screen name="opex-entry" options={{ title: "Opex entry" }} />
        <Stack.Screen name="metrics" options={{ title: "Key metrics" }} />
      </Stack>
    </RequireRole>
  );
}
