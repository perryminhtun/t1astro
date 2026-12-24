import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AdminLoginError } from "@/auth/adminLogin";
import { useAuth } from "@/auth/AuthContext";
import { useLocale } from "@/i18n/LocaleContext";
import { useLoginCopy } from "@/i18n/loginStrings";
import { colors } from "@/theme/colors";

/** Username/password admin form. Used on the web admin route only. */
export function AdminLoginForm() {
  const { signInWithAdminPassword } = useAuth();
  const { locale } = useLocale();
  const copy = useLoginCopy(locale);
  const [busy, setBusy] = useState(false);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState<string | null>(null);

  async function onAdminLogin() {
    setAdminError(null);
    setBusy(true);
    try {
      await signInWithAdminPassword(adminUsername, adminPassword);
    } catch (error) {
      if (error instanceof AdminLoginError) {
        if (error.code === "invalid_credentials") {
          setAdminError(copy.adminInvalid);
        } else if (error.code === "admin_login_unavailable") {
          setAdminError(copy.adminUnavailable);
        } else {
          setAdminError(copy.adminNetwork);
        }
      } else {
        setAdminError(copy.adminNetwork);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.adminBox}>
      <Text style={styles.adminTitle}>{copy.adminLogin}</Text>
      <Text style={styles.adminHelper}>{copy.adminHelper}</Text>
      <TextInput
        accessibilityLabel={copy.adminUsername}
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
        onChangeText={setAdminUsername}
        placeholder={copy.adminUsername}
        placeholderTextColor={colors.muted}
        style={styles.adminInput}
        value={adminUsername}
      />
      <TextInput
        accessibilityLabel={copy.adminPassword}
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
        onChangeText={setAdminPassword}
        placeholder={copy.adminPassword}
        placeholderTextColor={colors.muted}
        secureTextEntry
        style={styles.adminInput}
        value={adminPassword}
      />
      {adminError ? (
        <Text accessibilityLiveRegion="polite" style={styles.adminError}>
          {adminError}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onAdminLogin}
        style={[styles.adminBtn, busy && styles.disabled]}
      >
        <Text style={styles.adminBtnText}>{copy.adminSubmit}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  adminBox: {
    marginTop: 8,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: 10,
  },
  adminTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.navy,
    textAlign: "center",
  },
  adminHelper: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center",
  },
  adminInput: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.canvas,
    color: colors.ink,
    fontSize: 16,
  },
  adminError: {
    color: "#9B1C1C",
    fontWeight: "700",
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  adminBtn: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.navy,
    justifyContent: "center",
  },
  adminBtnText: {
    color: colors.gold,
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  disabled: {
    opacity: 0.5,
  },
});
