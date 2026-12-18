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
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        style={styles.scroll}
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
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {labelFor(cat)}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  /** Prevent FlatList sibling from collapsing this row on web. */
  wrap: {
    flexGrow: 0,
    flexShrink: 0,
    minHeight: 64,
    justifyContent: "center",
  },
  scroll: {
    flexGrow: 0,
  },
  row: {
    paddingHorizontal: 16,
    paddingRight: 28,
    gap: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 22,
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
    lineHeight: 22,
    color: colors.muted,
  },
  glyphActive: {
    color: colors.gold,
  },
  chipText: {
    fontSize: 13,
    lineHeight: 22,
    fontWeight: "600",
    color: colors.navy,
  },
  chipTextActive: {
    color: colors.navy,
    fontWeight: "800",
  },
});
