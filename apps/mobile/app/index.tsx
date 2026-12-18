import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { homeHrefForRole } from "@/navigation/roleHome";
import { colors } from "@/theme/colors";

/** Gate: unauthenticated -> login; else role home from server-verified session. */
export default function Index() {
  const { session, isReady } = useAuth();

  if (!isReady) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/login" />;
  }

  return (
    <Redirect
      href={homeHrefForRole(session.primaryRole, {
        onboardingComplete: session.user.onboardingComplete,
        astrologerStatus: session.user.astrologerStatus,
      })}
    />
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.canvas,
  },
});
