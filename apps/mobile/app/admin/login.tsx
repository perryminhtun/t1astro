import { Redirect } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/auth/AuthContext";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { useLocale } from "@/i18n/LocaleContext";
import { useLoginCopy } from "@/i18n/loginStrings";
import { colors } from "@/theme/colors";

/** Website admin login. Not shown on the shared Sign In screen. */
export default function AdminLoginScreen() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();
  const { locale } = useLocale();
  const copy = useLoginCopy(locale);

  if (session?.primaryRole === "admin") {
    return <Redirect href="/admin" />;
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 16),
          paddingBottom: Math.max(insets.bottom, 16) + 16,
        },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.top}>
        <Text style={styles.brand}>T1 Astro</Text>
        <LocaleSwitch />
      </View>
      <Text style={styles.title}>{copy.adminLogin}</Text>
      <AdminLoginForm />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flexGrow: 1,
    paddingHorizontal: 24,
    backgroundColor: colors.canvas,
    gap: 16,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: colors.navy,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.navy,
  },
});
