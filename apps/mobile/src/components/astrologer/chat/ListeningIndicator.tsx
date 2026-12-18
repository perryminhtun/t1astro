import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";

type Props = {
  listening: boolean;
  elapsedSec: number;
  label: string;
};

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? `0${s}` : s}`;
}

/** Listening pulse + elapsed timer while mic is active. */
export function ListeningIndicator({ listening, elapsedSec, label }: Props) {
  if (!listening) return null;

  return (
    <View
      style={styles.wrap}
      accessibilityRole="text"
      accessibilityLabel={`${label} ${formatTimer(elapsedSec)}`}
    >
      <View style={styles.dot} />
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.timer}>{formatTimer(elapsedSec)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#C44536",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.navy,
  },
  timer: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.gold,
  },
});
