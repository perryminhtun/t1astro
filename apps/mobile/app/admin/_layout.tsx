import { Stack } from "expo-router";

import { useLocale } from "@/i18n/LocaleContext";
import { useAdminCopy } from "@/i18n/adminStrings";
import { RequireRole } from "@/navigation/RequireRole";

export default function AdminStackLayout() {
  const { locale } = useLocale();
  const copy = useAdminCopy(locale);

  return (
    <RequireRole role="admin">
      <Stack screenOptions={{ headerShown: true, headerTintColor: "#0f6a5a" }}>
        <Stack.Screen name="index" options={{ title: copy.stackAdmin }} />
        <Stack.Screen
          name="astrologer-approvals"
          options={{ title: copy.stackApprovals }}
        />
        <Stack.Screen
          name="approved-astrologers"
          options={{ title: copy.stackApproved }}
        />
        <Stack.Screen
          name="weekly-payouts"
          options={{ title: copy.stackPayouts }}
        />
        <Stack.Screen name="opex-entry" options={{ title: copy.stackOpex }} />
        <Stack.Screen name="metrics" options={{ title: copy.stackMetrics }} />
      </Stack>
    </RequireRole>
  );
}
