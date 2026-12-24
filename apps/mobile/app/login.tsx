import { Link, Redirect, type Href } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/auth/AuthContext";
import { DEV_AUTH_FIXTURES } from "@/auth/devFixtures";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { useLocale } from "@/i18n/LocaleContext";
import { useLoginCopy } from "@/i18n/loginStrings";
import { useSubscriptionCopy } from "@/i18n/subscriptionStrings";
import { postLoginHref } from "@/navigation/postLoginHref";
import { useClientSurface } from "@/navigation/useClientSurface";
import { colors } from "@/theme/colors";

/**
 * Login: Google Sign-In for normal users. Admin username/password lives
 * on the web admin route. DEV fixture list is behind `__DEV__` — never a
 * production role picker.
 */
export default function LoginScreen() {
  const {
    session,
    signInWithGoogle,
    signInWithDevFixture,
    astrologerRegisterIntent,
    requestAstrologerRegister,
    beginAstrologerApplication,
  } = useAuth();
  const surface = useClientSurface();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const { locale } = useLocale();
  const copy = useLoginCopy(locale);
  const pay = useSubscriptionCopy(locale);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session && astrologerRegisterIntent) {
      beginAstrologerApplication();
    }
  }, [session, astrologerRegisterIntent, beginAstrologerApplication]);

  if (session) {
    if (astrologerRegisterIntent) {
      return (
        <View style={styles.root}>
          <Text style={styles.hint}>{pay.registerSignInHint}</Text>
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

  async function onGoogle() {
    setBusy(true);
    try {
      await signInWithGoogle();
    } finally {
      setBusy(false);
    }
  }

  /**
   * Registration still needs the existing Google session. The Sign In
   * register button used to set a flag and stay on this screen, which
   * looked like a dead tap on the phone. Start that Google sign-in here
   * so the existing post-login path can open astrologer registration.
   */
  async function onRegisterAsAstrologer() {
    requestAstrologerRegister();
    setBusy(true);
    try {
      await signInWithGoogle();
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.root,
        {
          minHeight: windowHeight,
          paddingTop: Math.max(insets.top, 12) + 8,
          paddingBottom: Math.max(insets.bottom, 16) + 16,
        },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <LocaleSwitch />
      </View>

      <View style={styles.main}>
        <View style={styles.header}>
          <View style={styles.logoWrap}>
            <Image
              accessibilityLabel="T1 ASTRO ASTROLOGY"
              source={require("../assets/t1-astro-logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>{copy.title}</Text>
          <Text style={styles.body}>{copy.helper}</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={onGoogle}
          style={[styles.primaryBtn, busy && styles.disabled]}
        >
          <Text style={styles.primaryBtnText}>{copy.continueGoogle}</Text>
        </Pressable>

        {astrologerRegisterIntent ? (
          <Text style={styles.hint}>{pay.registerSignInHint}</Text>
        ) : null}

        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={onRegisterAsAstrologer}
          style={[styles.registerBtn, busy && styles.disabled]}
        >
          <Text style={styles.registerBtnText}>{copy.registerAsAstrologer}</Text>
        </Pressable>
      </View>

      <View style={styles.legalRow}>
        <Link href={"/legal/terms" as Href} asChild>
          <Pressable accessibilityRole="link">
            <Text style={styles.legalLink}>{copy.terms}</Text>
          </Pressable>
        </Link>
        <Text style={styles.legalSep}>·</Text>
        <Link href={"/legal/privacy" as Href} asChild>
          <Pressable accessibilityRole="link">
            <Text style={styles.legalLink}>{copy.privacy}</Text>
          </Pressable>
        </Link>
      </View>

      {__DEV__ ? (
        <View style={styles.devBox}>
          <Text style={styles.devTitle}>DEV ONLY — mock auth fixtures</Text>
          <Text style={styles.devHint}>
            Simulates a server auth response with selectable roles for local
            navigation demos. Not shown in production builds.
          </Text>
          {DEV_AUTH_FIXTURES.map((fixture) => (
            <Pressable
              key={fixture.id}
              accessibilityRole="button"
              onPress={() => signInWithDevFixture(fixture.id)}
              style={styles.devBtn}
            >
              <Text style={styles.devBtnText}>{fixture.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  root: {
    flexGrow: 1,
    paddingHorizontal: 24,
    backgroundColor: colors.canvas,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    minHeight: 28,
  },
  main: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "stretch",
    paddingVertical: 28,
    gap: 16,
  },
  header: {
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  logoWrap: {
    width: 140,
    height: 140,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logo: {
    width: 140,
    height: 140,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.ink,
    textAlign: "center",
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    textAlign: "center",
  },
  primaryBtn: {
    backgroundColor: colors.brand,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: "center",
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  hint: {
    fontSize: 13,
    lineHeight: 22,
    color: colors.muted,
    textAlign: "center",
  },
  registerBtn: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.navy,
    justifyContent: "center",
  },
  registerBtnText: {
    color: colors.gold,
    fontWeight: "700",
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  legalRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 8,
    paddingBottom: 4,
  },
  legalLink: {
    fontSize: 12,
    color: colors.navy,
    textDecorationLine: "underline",
    fontWeight: "600",
  },
  legalSep: {
    fontSize: 12,
    color: colors.muted,
  },
  disabled: {
    opacity: 0.5,
  },
  devBox: {
    marginTop: 24,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d4a017",
    backgroundColor: "#fff8e6",
    gap: 8,
  },
  devTitle: {
    fontWeight: "800",
    color: "#8a5a00",
    fontSize: 14,
  },
  devHint: {
    fontSize: 12,
    lineHeight: 17,
    color: "#6b5420",
    marginBottom: 4,
  },
  devBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0c878",
  },
  devBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
});
