import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { AuthProvider } from "@/auth/AuthContext";
import { LocaleProvider } from "@/i18n/LocaleContext";
import { pingApiHealth } from "@/services/apiHealth";

/**
 * Root navigator: AuthProvider + stack groups per role.
 * After login, `index` redirects into the stack matching server-verified
 * primary role (resolvePrimaryRole: admin > investor > astrologer > user).
 * User first screen = calculator-first home (D52), not a menu hub.
 * Normal users sign in with the Google stub. Admin uses API username/password.
 * No production role picker.
 */
export default function RootLayout() {
  useEffect(() => {
    void pingApiHealth().catch(() => {
      // Launch continues if the API is unreachable; screens stay on local stubs.
    });
  }, []);

  return (
    <AuthProvider>
      <LocaleProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen name="legal/terms" />
          <Stack.Screen name="legal/privacy" />
          <Stack.Screen name="use-mobile-app" />
          <Stack.Screen name="a/[publicSlug]" />
          <Stack.Screen name="user" />
          <Stack.Screen name="astrologer" />
          <Stack.Screen name="investor" />
          <Stack.Screen name="admin" />
        </Stack>
      </LocaleProvider>
    </AuthProvider>
  );
}
