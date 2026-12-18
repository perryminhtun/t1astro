import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";

type Props = {
  kind: "loading" | "empty" | "error";
  title: string;
  detail?: string;
};

/** Shared loading / empty / error surface for Astrologer Mode. */
export function AstroStateView({ kind, title, detail }: Props) {
  return (
    <View style={styles.wrap} accessibilityRole="summary">
      {kind === "loading" ? (
        <ActivityIndicator color={colors.gold} size="large" />
      ) : null}
      <Text style={styles.title}>{title}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: "center",
    gap: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.navy,
    textAlign: "center",
  },
  detail: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center",
  },
});
