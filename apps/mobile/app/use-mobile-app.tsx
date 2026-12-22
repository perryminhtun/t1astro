import {
  USER_MOBILE_APP_ONLY_MESSAGE,
  evaluatePlatformAccess,
} from "@t1astro/shared";
import { Redirect } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { homeHrefForRole } from "@/navigation/roleHome";
import { useClientSurface } from "@/navigation/useClientSurface";
import { colors } from "@/theme/colors";

/**
 * Standard users on a native tablet land here.
 * Phone and web sessions continue into the user calculator.
 */
export default function UseMobileAppScreen() {
  const { session, logout } = useAuth();
  const surface = useClientSurface();

  if (!session) {
    return <Redirect href="/login" />;
  }

  const access = evaluatePlatformAccess(session.primaryRole, surface);
  if (access.allowed) {
    return (
      <Redirect
        href={homeHrefForRole(session.primaryRole, {
          onboardingComplete: session.user.onboardingComplete,
          astrologerStatus: session.user.astrologerStatus,
        })}
      />
    );
  }

  return (
    <View style={styles.root}>
      <Text style={styles.brand}>T1 Astro</Text>
      <Text style={styles.title}>{USER_MOBILE_APP_ONLY_MESSAGE}</Text>
      <Text style={styles.body}>
        Standard user accounts work in the T1 Astro mobile phone app and web
        browser. This tablet session cannot open the user calculator.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={logout}
        style={styles.btn}
      >
        <Text style={styles.btnText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
    paddingHorizontal: 28,
    paddingTop: 96,
    gap: 14,
  },
  brand: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.gold,
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "800",
    color: colors.navy,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
  btn: {
    alignSelf: "flex-start",
    marginTop: 12,
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnText: {
    color: colors.gold,
    fontWeight: "800",
  },
});
