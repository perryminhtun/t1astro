import { router, usePathname, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLocale } from "@/i18n/LocaleContext";
import { colors } from "@/theme/colors";

type TabId = "calculator" | "marketplace" | "profile";

const TABS: { id: TabId; href: Href; match: string; glyph: string }[] = [
  { id: "calculator", href: "/user" as Href, match: "/user", glyph: "⌂" },
  {
    id: "marketplace",
    href: "/user/marketplace" as Href,
    match: "/user/marketplace",
    glyph: "✧",
  },
  { id: "profile", href: "/user/profile" as Href, match: "/user/profile", glyph: "◎" },
];

/**
 * Light Phase 2 bottom nav stub (Calculator / Marketplace / Profile).
 * Floating pill concept from marketplace reference — T1 navy/gold restyle.
 * Does not replace calculator-first home.
 */
export function Phase2BottomNav() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { t } = useLocale();

  const labels: Record<TabId, string> = {
    calculator: t.navCalculator,
    marketplace: t.navMarketplace,
    profile: t.navProfile,
  };

  function isActive(tab: (typeof TABS)[number]): boolean {
    if (tab.id === "calculator") {
      return (
        pathname === "/user" ||
        pathname === "/user/" ||
        pathname === "/user/index"
      );
    }
    return pathname === tab.match || pathname.startsWith(`${tab.match}/`);
  }

  return (
    <View
      style={[
        styles.wrap,
        { paddingBottom: Math.max(insets.bottom, 10) },
      ]}
    >
      <View style={styles.bar}>
        {TABS.map((tab) => {
          const active = isActive(tab);
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => {
                if (!active) {
                  router.push(tab.href);
                }
              }}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.glyph, active && styles.glyphActive]}>
                {tab.glyph}
              </Text>
              <Text style={[styles.label, active && styles.labelActive]}>
                {labels[tab.id]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingTop: 6,
    backgroundColor: "transparent",
  },
  bar: {
    flexDirection: "row",
    backgroundColor: "#EEF1F6",
    borderRadius: 28,
    padding: 6,
    borderWidth: 1,
    borderColor: "rgba(24,40,89,0.08)",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingVertical: 8,
    borderRadius: 22,
  },
  tabActive: {
    backgroundColor: colors.navy,
  },
  glyph: {
    fontSize: 14,
    color: colors.muted,
  },
  glyphActive: {
    color: colors.gold,
  },
  label: {
    fontSize: 11,
    lineHeight: 18,
    fontWeight: "600",
    color: colors.muted,
  },
  labelActive: {
    color: colors.gold,
    fontWeight: "800",
  },
});
