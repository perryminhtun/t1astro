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

/** Pill bar only: wrap pad, bar pad/border, tab pad, glyph, gap, Myanmar-safe label. */
const TAB_BAR_BODY = 6 + 12 + 2 + 16 + 18 + 2 + 22;
const SCROLL_GAP = 16;

/**
 * Reserved space so the last scroll content clears the fixed tab bar.
 * Includes the bar body, safe-area (or min) padding, and a small gap.
 */
export function phase2BottomNavInset(bottomSafeArea: number): number {
  return TAB_BAR_BODY + Math.max(bottomSafeArea, 10) + SCROLL_GAP;
}

export function usePhase2BottomNavInset(): number {
  const insets = useSafeAreaInsets();
  return phase2BottomNavInset(insets.bottom);
}

/**
 * Light Phase 2 bottom nav stub (Calculator / Marketplace / Profile).
 * Floating pill concept from marketplace reference — T1 navy/gold restyle.
 * Does not replace calculator-first home.
 * Pinned to the screen bottom so scrolling cannot clip or cover the tabs.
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
      pointerEvents="box-none"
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
              <Text
                numberOfLines={1}
                style={[styles.label, active && styles.labelActive]}
              >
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
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    paddingHorizontal: 16,
    paddingTop: 6,
    backgroundColor: colors.canvas,
    overflow: "visible",
  },
  bar: {
    flexDirection: "row",
    backgroundColor: "#EEF1F6",
    borderRadius: 28,
    padding: 6,
    borderWidth: 1,
    borderColor: "rgba(24,40,89,0.08)",
    overflow: "visible",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingVertical: 8,
    borderRadius: 22,
    overflow: "visible",
  },
  tabActive: {
    backgroundColor: colors.navy,
  },
  glyph: {
    fontSize: 14,
    lineHeight: 18,
    color: colors.muted,
  },
  glyphActive: {
    color: colors.gold,
  },
  label: {
    fontSize: 11,
    lineHeight: 22,
    fontWeight: "600",
    color: colors.muted,
  },
  labelActive: {
    color: colors.gold,
    fontWeight: "800",
  },
});
