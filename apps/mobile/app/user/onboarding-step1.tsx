import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { colors } from "@/theme/colors";

/**
 * Onboarding Step 1 (required): display name + DOB DD/MM/YYYY.
 * Form is a stub; completing navigates to Step 2 (optional).
 */
export default function OnboardingStep1Screen() {
  const { session, completeOnboardingStep1 } = useAuth();
  const [name, setName] = useState(session?.user.displayName ?? "");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  function onContinue() {
    completeOnboardingStep1();
    router.replace("/user/onboarding-step2");
  }

  return (
    <PlaceholderScreen
      title="Onboarding — Step 1"
      subtitle="Required: name + DOB (DD / MM / YYYY). Google name may autofill. Phase 1 math uses DOB only."
      showLogout
    >
      <Text style={styles.label}>Display name</Text>
      <TextInput
        onChangeText={setName}
        placeholder="Name"
        style={styles.input}
        value={name}
      />
      <Text style={styles.label}>Date of birth</Text>
      <View style={styles.row}>
        <TextInput
          keyboardType="number-pad"
          maxLength={2}
          onChangeText={setDay}
          placeholder="DD"
          style={[styles.input, styles.box]}
          value={day}
        />
        <TextInput
          keyboardType="number-pad"
          maxLength={2}
          onChangeText={setMonth}
          placeholder="MM"
          style={[styles.input, styles.box]}
          value={month}
        />
        <TextInput
          keyboardType="number-pad"
          maxLength={4}
          onChangeText={setYear}
          placeholder="YYYY"
          style={[styles.input, styles.boxWide]}
          value={year}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onContinue}
        style={styles.btn}
      >
        <Text style={styles.btnText}>Continue to Step 2</Text>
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
  row: {
    flexDirection: "row",
    gap: 8,
  },
  box: {
    width: 64,
    textAlign: "center",
  },
  boxWide: {
    flex: 1,
    textAlign: "center",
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
});
