import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  CHAT_SNIPPETS,
  type ChatSnippet,
} from "@/astrologer/chatSnippets";
import type { UiLocale } from "@/i18n/strings";
import { colors } from "@/theme/colors";

type Props = {
  locale: UiLocale;
  title: string;
  onInsert: (text: string) => void;
  disabled?: boolean;
};

/** Readings / remedies / booking phrase chips → composer draft only. */
export function QuickSnippetChips({
  locale,
  title,
  onInsert,
  disabled,
}: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        contentContainerStyle={styles.row}
      >
        {CHAT_SNIPPETS.map((snip) => (
          <Chip
            key={snip.id}
            snippet={snip}
            locale={locale}
            disabled={disabled}
            onPress={() => onInsert(snip.body[locale])}
          />
        ))}
      </ScrollView>
    </View>
  );
}

function Chip({
  snippet,
  locale,
  onPress,
  disabled,
}: {
  snippet: ChatSnippet;
  locale: UiLocale;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`snippet-${snippet.id}`}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, disabled && styles.chipDisabled]}
    >
      <Text style={styles.chipCat}>{snippet.category}</Text>
      <Text style={styles.chipLabel}>{snippet.label[locale]}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    gap: 6,
  },
  title: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.muted,
  },
  row: {
    gap: 8,
    paddingRight: 24,
  },
  chip: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 108,
    gap: 4,
  },
  chipDisabled: {
    opacity: 0.45,
  },
  chipCat: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: "700",
    color: colors.gold,
    textTransform: "uppercase",
  },
  chipLabel: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "700",
    color: colors.navy,
  },
});
