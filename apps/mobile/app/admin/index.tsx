import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { LocaleSwitch } from "@/components/LocaleSwitch";
import { NavLink } from "@/components/NavLink";
import { useLocale } from "@/i18n/LocaleContext";
import { useAdminCopy } from "@/i18n/adminStrings";
import { colors } from "@/theme/colors";

export default function AdminHomeScreen() {
  const { logout } = useAuth();
  const { locale } = useLocale();
  const copy = useAdminCopy(locale);

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <View style={styles.top}>
        <Text style={styles.brand}>T1 Astro</Text>
        <LocaleSwitch />
      </View>
      <Text style={styles.title}>{copy.homeTitle}</Text>
      <Text style={styles.subtitle}>{copy.homeSubtitle}</Text>
      <NavLink href="/admin/astrologer-approvals" label={copy.menuApprovals} />
      <NavLink href="/admin/approved-astrologers" label={copy.menuApproved} />
      <NavLink href="/admin/weekly-payouts" label={copy.menuPayouts} />
      <NavLink href="/admin/opex-entry" label={copy.menuOpex} />
      <NavLink href="/admin/metrics" label={copy.menuMetrics} />
      <Pressable
        accessibilityRole="button"
        onPress={logout}
        style={styles.logout}
      >
        <Text style={styles.logoutText}>{copy.logout}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    padding: 20,
    gap: 10,
    backgroundColor: colors.canvas,
    paddingBottom: 48,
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
  title: { fontSize: 26, fontWeight: "800", color: colors.navy },
  subtitle: { fontSize: 14, lineHeight: 20, color: colors.muted, marginBottom: 8 },
  logout: {
    marginTop: 20,
    alignSelf: "flex-start",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: colors.navy,
  },
  logoutText: { color: colors.gold, fontWeight: "800", fontSize: 15 },
});
