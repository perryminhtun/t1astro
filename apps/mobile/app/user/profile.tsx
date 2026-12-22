import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { realDisplayName } from "@/auth/displayName";
import {
  Phase2BottomNav,
  usePhase2BottomNavInset,
} from "@/components/Phase2BottomNav";
import { useLocale } from "@/i18n/LocaleContext";
import { colors } from "@/theme/colors";

/** Profile / Birth Time & City / mode later — navigation target from top bar. */
export default function ProfileScreen() {
  const { session, logout } = useAuth();
  const { t } = useLocale();
  const tabInset = usePhase2BottomNavInset();
  const user = session?.user;

  return (
    <View style={styles.shell}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.root, { paddingBottom: tabInset }]}
      >
        <Text style={styles.brand}>T1 Astro</Text>
        <Text style={styles.title}>{t.profileTitle}</Text>
        <Text style={styles.hint}>{t.profileHint}</Text>
        <Text style={styles.meta}>
          {realDisplayName(user?.displayName)}
          {user?.dobDay != null
            ? ` · ${String(user.dobDay).padStart(2, "0")}/${String(user.dobMonth).padStart(2, "0")}/${user.dobYear}`
            : ""}
        </Text>
        <Text style={styles.meta}>
          {user?.birthTime || user?.birthCity
            ? `${user.birthTime ?? "—"} · ${user.birthCity ?? "—"}`
            : "—"}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={logout}
          style={styles.logout}
        >
          <Text style={styles.logoutText}>{t.logout}</Text>
        </Pressable>
      </ScrollView>
      <Phase2BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.canvas,
    overflow: "hidden",
    position: "relative",
  },
  scroll: {
    flex: 1,
  },
  root: {
    backgroundColor: colors.canvas,
    paddingHorizontal: 24,
    paddingTop: 32,
    gap: 10,
  },
  brand: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.gold,
    backgroundColor: colors.navy,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: "hidden",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.navy,
  },
  hint: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  meta: {
    fontSize: 15,
    color: colors.ink,
  },
  logout: {
    marginTop: 24,
    alignSelf: "flex-start",
    backgroundColor: colors.navy,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  logoutText: {
    color: colors.gold,
    fontWeight: "700",
    fontSize: 15,
  },
});
