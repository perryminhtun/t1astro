import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AuthProvider } from "@/auth/AuthContext";

/**
 * Root navigator: AuthProvider + stack groups per role.
 * After login, `index` redirects into the stack matching server-verified
 * primary role (resolvePrimaryRole: admin > investor > astrologer > user).
 * Auth = Google + Phone OTP only (stubs); no production role picker.
 */
export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="user" />
        <Stack.Screen name="astrologer" />
        <Stack.Screen name="investor" />
        <Stack.Screen name="admin" />
      </Stack>
    </AuthProvider>
  );
}
