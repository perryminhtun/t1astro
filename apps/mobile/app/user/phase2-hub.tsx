import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useLocale } from "@/i18n/LocaleContext";
import { colors } from "@/theme/colors";

/**
 * Light Phase 2 entry hub — does not replace calculator home.
 * Primary action: open marketplace directory.
 */
export default function Phase2HubScreen() {
  const { t } = useLocale();

  return (
    <View style={styles.root}>
      <Text style={styles.brand}>T1 Astro</Text>
      <Text style={styles.title}>{t.phase2HubTitle}</Text>
      <Text style={styles.subtitle}>{t.phase2HubSubtitle}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/user/marketplace" as Href)}
        style={styles.cta}
      >
        <Text style={styles.ctaText}>{t.openMarketplace}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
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
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
  cta: {
    marginTop: 16,
    backgroundColor: colors.navy,
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  ctaText: {
    textAlign: "center",
    color: colors.gold,
    fontSize: 16,
    fontWeight: "800",
  },
});
