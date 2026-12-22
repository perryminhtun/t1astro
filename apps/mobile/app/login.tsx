import { Link, Redirect, type Href } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/auth/AuthContext";
import { DEV_AUTH_FIXTURES } from "@/auth/devFixtures";
import {
  normalizeMyanmarPhone,
  phoneForOtpSubmit,
  sanitizePhoneDraft,
} from "@/auth/phoneNormalize";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { useLocale } from "@/i18n/LocaleContext";
import { useLoginCopy } from "@/i18n/loginStrings";
import { useSubscriptionCopy } from "@/i18n/subscriptionStrings";
import { postLoginHref } from "@/navigation/postLoginHref";
import { useClientSurface } from "@/navigation/useClientSurface";
import { colors } from "@/theme/colors";

/**
 * Login: Google + Phone OTP only.
 * DEV fixture list is behind `__DEV__` — never a production role picker.
 */
export default function LoginScreen() {
  const {
    session,
    signInWithGoogle,
    signInWithPhoneOtp,
    signInWithDevFixture,
    astrologerRegisterIntent,
    requestAstrologerRegister,
    beginAstrologerApplication,
  } = useAuth();
  const surface = useClientSurface();
  const insets = useSafeAreaInsets();
  const { locale } = useLocale();
  const copy = useLoginCopy(locale);
  const pay = useSubscriptionCopy(locale);
  const [phone, setPhone] = useState("+959");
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

  async function onPhone() {
    const e164 = phoneForOtpSubmit(phone);
    setPhone(normalizeMyanmarPhone(phone) || "+959");
    setBusy(true);
    try {
      await signInWithPhoneOtp(e164);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.root,
        { paddingTop: Math.max(insets.top, 12) + 8 },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <View style={styles.topBarSpacer} />
        <LocaleSwitch />
      </View>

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

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onGoogle}
        style={[styles.primaryBtn, busy && styles.disabled]}
      >
        <Text style={styles.primaryBtnText}>{copy.continueGoogle}</Text>
      </Pressable>

      <Text style={styles.label}>{copy.phoneLabel}</Text>
      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="phone-pad"
        onBlur={() => {
          const next = normalizeMyanmarPhone(phone);
          if (next) setPhone(next);
        }}
        onChangeText={(value) => setPhone(sanitizePhoneDraft(value))}
        placeholder={copy.phonePlaceholder}
        placeholderTextColor={colors.muted}
        style={styles.input}
        value={phone}
      />
      <Text style={styles.hint}>{copy.phoneHint}</Text>
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onPhone}
        style={[styles.secondaryBtn, busy && styles.disabled]}
      >
        <Text style={styles.secondaryBtnText}>{copy.sendOtp}</Text>
      </Pressable>

      {astrologerRegisterIntent ? (
        <Text style={styles.hint}>{pay.registerSignInHint}</Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        onPress={requestAstrologerRegister}
        style={styles.registerBtn}
      >
        <Text style={styles.registerBtnText}>{pay.registerAsAstrologer}</Text>
      </Pressable>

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
  root: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
    backgroundColor: colors.canvas,
    gap: 8,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    minHeight: 28,
  },
  topBarSpacer: {
    flex: 1,
  },
  logoWrap: {
    alignItems: "center",
    marginTop: 4,
    marginBottom: 4,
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
    marginBottom: 4,
  },
  primaryBtn: {
    backgroundColor: colors.brand,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 4,
  },
  primaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  secondaryBtn: {
    backgroundColor: colors.ink,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  secondaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  label: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  input: {
    borderWidth: 1,
    borderColor: "#c9d0d8",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: "#fff",
    color: colors.ink,
  },
  hint: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
    marginTop: -2,
  },
  registerBtn: {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.navy,
  },
  registerBtnText: {
    color: colors.gold,
    fontWeight: "700",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  legalRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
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
