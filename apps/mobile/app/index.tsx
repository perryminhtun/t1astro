import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useEffect } from "react";

import { useAuth } from "@/auth/AuthContext";
import { postLoginHref } from "@/navigation/postLoginHref";
import { useClientSurface } from "@/navigation/useClientSurface";
import { colors } from "@/theme/colors";

/** Gate: unauthenticated -> login; else role home from server-verified session. */
export default function Index() {
  const { session, isReady, astrologerRegisterIntent, beginAstrologerApplication } =
    useAuth();
  const surface = useClientSurface();

  useEffect(() => {
    if (session && astrologerRegisterIntent) {
      beginAstrologerApplication();
    }
  }, [session, astrologerRegisterIntent, beginAstrologerApplication]);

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

  if (astrologerRegisterIntent) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  return (
    <Redirect
      href={postLoginHref(session.primaryRole, surface, {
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
