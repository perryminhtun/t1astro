import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";

export type AstrologerTabId =
  | "overview"
  | "clients"
  | "readings"
  | "bookings"
  | "earnings";

type Props = {
  active: AstrologerTabId;
  labels: Record<AstrologerTabId, string>;
  onChange: (id: AstrologerTabId) => void;
};

const ORDER: AstrologerTabId[] = [
  "overview",
  "clients",
  "readings",
  "bookings",
  "earnings",
];

export function AstrologerTabBar({ active, labels, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        contentContainerStyle={styles.row}
      >
        {ORDER.map((id) => {
          const selected = id === active;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => onChange(id)}
              style={[styles.chip, selected && styles.chipActive]}
            >
              <Text style={[styles.label, selected && styles.labelActive]}>
                {labels[id]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  row: {
    paddingHorizontal: 12,
    paddingRight: 28,
    paddingVertical: 10,
    gap: 8,
    alignItems: "center",
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: "#EEF1F6",
  },
  chipActive: {
    backgroundColor: colors.navy,
  },
  label: {
    fontSize: 13,
    lineHeight: 22,
    fontWeight: "700",
    color: colors.muted,
  },
  labelActive: {
    color: colors.gold,
  },
});
