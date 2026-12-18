import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { colors } from "@/theme/colors";

/**
 * Onboarding Step 2 (optional): birth time + city.
 * Skip → UserCalculatorHomeScreen. Editable later in Profile (stub).
 */
export default function OnboardingStep2Screen() {
  const { skipOnboardingStep2 } = useAuth();
  const [time, setTime] = useState("");
  const [city, setCity] = useState("");

  function finish() {
    skipOnboardingStep2();
    router.replace("/user");
  }

  return (
    <PlaceholderScreen
      title="Onboarding — Step 2"
      subtitle={
        'Optional: birth time + city. Skip with "Don\'t know / later". Used for Phase 2 KP/chart — not Phase 1 math.'
      }
      showLogout
    >
      <Text style={styles.label}>Birth time (optional)</Text>
      <TextInput
        onChangeText={setTime}
        placeholder="HH:MM"
        style={styles.input}
        value={time}
      />
      <Text style={styles.label}>Birth city (optional)</Text>
      <TextInput
        onChangeText={setCity}
        placeholder="City"
        style={styles.input}
        value={city}
      />
      <Pressable accessibilityRole="button" onPress={finish} style={styles.btn}>
        <Text style={styles.btnText}>Save & continue</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={finish}
        style={styles.skip}
      >
        <Text style={styles.skipText}>{"Don't know / add later"}</Text>
      </Pressable>
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  label: {
    marginTop: 8,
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
  btn: {
    marginTop: 16,
    backgroundColor: colors.brand,
    paddingVertical: 14,
    borderRadius: 10,
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },
  skip: {
    marginTop: 8,
    paddingVertical: 12,
  },
  skipText: {
    textAlign: "center",
    color: colors.muted,
    fontWeight: "600",
  },
});
