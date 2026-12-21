import { Redirect } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { DEV_AUTH_FIXTURES } from "@/auth/devFixtures";
import { postLoginHref } from "@/navigation/postLoginHref";
import { useClientSurface } from "@/navigation/useClientSurface";
import { colors } from "@/theme/colors";

/**
 * Login: Google + Phone OTP stubs only.
 * DEV fixture list is behind `__DEV__` — never a production role picker.
 */
export default function LoginScreen() {
  const {
    session,
    signInWithGoogle,
    signInWithPhoneOtp,
    signInWithDevFixture,
  } = useAuth();
  const surface = useClientSurface();
  const [phone, setPhone] = useState("+959");
  const [busy, setBusy] = useState(false);

  if (session) {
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
    setBusy(true);
    try {
      await signInWithPhoneOtp(phone.trim() || "+959000000000");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <Text style={styles.brand}>T1 Astro</Text>
      <Text style={styles.title}>Sign in</Text>
      <Text style={styles.body}>
        Google Sign-In or Phone OTP only. Role comes from the server — there is
        no client-side role picker in production.
      </Text>

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onGoogle}
        style={[styles.primaryBtn, busy && styles.disabled]}
      >
        <Text style={styles.primaryBtnText}>Continue with Google (stub)</Text>
      </Pressable>

      <Text style={styles.label}>Phone (E.164)</Text>
      <TextInput
        autoCapitalize="none"
        keyboardType="phone-pad"
        onChangeText={setPhone}
        style={styles.input}
        value={phone}
      />
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onPhone}
        style={[styles.secondaryBtn, busy && styles.disabled]}
      >
        <Text style={styles.secondaryBtnText}>Send Phone OTP (stub)</Text>
      </Pressable>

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
    paddingTop: 72,
    paddingBottom: 48,
    backgroundColor: colors.canvas,
    gap: 10,
  },
  brand: {
    fontSize: 36,
    fontWeight: "800",
    color: colors.brand,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 8,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    marginBottom: 12,
  },
  primaryBtn: {
    backgroundColor: colors.brand,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 8,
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
    marginTop: 16,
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
  disabled: {
    opacity: 0.5,
  },
  devBox: {
    marginTop: 32,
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
