import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  MARKETPLACE_CATEGORIES,
  type MarketplaceCategory,
} from "@/marketplace/types";
import { useLocale } from "@/i18n/LocaleContext";
import { colors } from "@/theme/colors";

type Props = {
  selected: MarketplaceCategory;
  onSelect: (category: MarketplaceCategory) => void;
};

/** Simple glyph markers — not copied from competing apps. */
const CHIP_GLYPH: Record<MarketplaceCategory, string> = {
  all: "▦",
  love: "♡",
  career: "◇",
  education: "△",
  remedies: "✦",
  health: "○",
  family: "◎",
};

export function CategoryChips({ selected, onSelect }: Props) {
  const { t } = useLocale();

  const labelFor = (cat: MarketplaceCategory): string => {
    switch (cat) {
      case "all":
        return t.categoryAll;
      case "love":
        return t.categoryLove;
      case "career":
        return t.categoryCareer;
      case "education":
        return t.categoryEducation;
      case "remedies":
        return t.categoryRemedies;
      case "health":
        return t.categoryHealth;
      case "family":
        return t.categoryFamily;
      default:
        return cat;
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {MARKETPLACE_CATEGORIES.map((cat) => {
        const active = cat === selected;
        return (
          <Pressable
            key={cat}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(cat)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <View style={styles.chipInner}>
              <Text style={[styles.glyph, active && styles.glyphActive]}>
                {CHIP_GLYPH[cat]}
              </Text>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {labelFor(cat)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    gap: 8,
    paddingVertical: 6,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.surface,
    borderColor: colors.gold,
  },
  chipInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  glyph: {
    fontSize: 12,
    color: colors.muted,
  },
  glyphActive: {
    color: colors.gold,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.navy,
  },
  chipTextActive: {
    color: colors.navy,
    fontWeight: "800",
  },
});
