import { Stack } from "expo-router";

import { RequireRole } from "@/navigation/RequireRole";

export default function InvestorStackLayout() {
  return (
    <RequireRole role="investor">
      <Stack screenOptions={{ headerShown: true, headerTintColor: "#0f6a5a" }}>
        <Stack.Screen
          name="index"
          options={{ title: "Investor Overview" }}
        />
        <Stack.Screen
          name="revenue"
          options={{ title: "Revenue (provisional)" }}
        />
        <Stack.Screen name="expenses" options={{ title: "Itemized expenses" }} />
        <Stack.Screen
          name="settlements"
          options={{ title: "Settlements (70/30)" }}
        />
      </Stack>
    </RequireRole>
  );
}
