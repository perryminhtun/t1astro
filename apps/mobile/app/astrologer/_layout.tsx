import { Stack } from "expo-router";

import { RequireAstrologerArea } from "@/navigation/RequireAstrologerArea";
import { colors } from "@/theme/colors";

export default function AstrologerStackLayout() {
  return (
    <RequireAstrologerArea>
      <Stack
        screenOptions={{
          headerShown: true,
          headerTintColor: colors.navy,
          headerTitleStyle: { fontWeight: "700", color: colors.navy },
          contentStyle: { backgroundColor: colors.canvas },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Astrologer" }} />
        <Stack.Screen
          name="dashboard"
          options={{ title: "AstrologerDashboardScreen", headerShown: false }}
        />
        <Stack.Screen
          name="pending"
          options={{ title: "AstrologerPendingScreen", headerShown: false }}
        />
        <Stack.Screen
          name="suspended"
          options={{ title: "AstrologerSuspendedScreen", headerShown: false }}
        />
        <Stack.Screen
          name="apply"
          options={{ title: "Apply", headerShown: false }}
        />
        <Stack.Screen
          name="register"
          options={{ title: "AstrologerRegisterScreen", headerShown: false }}
        />
        <Stack.Screen
          name="chat/[threadId]"
          options={{ title: "Chat", headerShown: false }}
        />
      </Stack>
    </RequireAstrologerArea>
  );
}
