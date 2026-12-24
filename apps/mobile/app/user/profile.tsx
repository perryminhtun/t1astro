import { router, type Href } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { realDisplayName } from "@/auth/displayName";
import {
  Phase2BottomNav,
  usePhase2BottomNavInset,
} from "@/components/Phase2BottomNav";
import { useLocale } from "@/i18n/LocaleContext";
import { useSubscriptionCopy } from "@/i18n/subscriptionStrings";
import { fetchUserSubscriptionApi } from "@/services/paymentApi";
import { colors } from "@/theme/colors";

/** Profile / Birth Time & City / mode later — navigation target from top bar. */
export default function ProfileScreen() {
  const { session, logout } = useAuth();
  const { t, locale } = useLocale();
  const copy = useSubscriptionCopy(locale);
  const tabInset = usePhase2BottomNavInset();
  const user = session?.user;
  const [planBadge, setPlanBadge] = useState<"Free" | "Premium">("Free");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;
    void fetchUserSubscriptionApi(userId).then((status) => {
      setPlanBadge(status.premium ? "Premium" : "Free");
      setPending(status.pendingVerification);
    });
  }, [user?.id]);

  function onRegisterAstrologer() {
    router.push("/astrologer/register" as Href);
  }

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

        <View style={styles.badgeRow}>
          <Text style={styles.badge}>
            {planBadge === "Premium" ? copy.planBadgePremium : copy.planBadgeFree}
          </Text>
        </View>
        {pending ? <Text style={styles.pending}>{copy.pendingNote}</Text> : null}
        <View style={styles.actions}>
          {planBadge !== "Premium" ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/user/subscription" as Href)}
              style={styles.actionBtn}
            >
              <Text style={styles.actionBtnText}>{copy.upgradeCta}</Text>
            </Pressable>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={logout}
            style={styles.actionBtn}
          >
            <Text style={styles.actionBtnText}>{t.logout}</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onRegisterAstrologer}
            style={styles.actionBtn}
          >
            <Text style={styles.actionBtnText}>{copy.registerAsAstrologer}</Text>
          </Pressable>
        </View>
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
  badgeRow: {
    flexDirection: "row",
    marginTop: 8,
  },
  badge: {
    backgroundColor: colors.navy,
    color: colors.gold,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
  },
  pending: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  actions: {
    marginTop: 8,
    marginBottom: 16,
    gap: 12,
    alignSelf: "stretch",
  },
  actionBtn: {
    alignSelf: "stretch",
    width: "100%",
    minHeight: 52,
    backgroundColor: colors.navy,
    borderWidth: 1,
    borderColor: colors.gold,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnText: {
    color: colors.gold,
    fontWeight: "700",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
