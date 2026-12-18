import { StyleSheet, Text } from "react-native";

import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { colors } from "@/theme/colors";

export default function InvestorRevenueScreen() {
  return (
    <PlaceholderScreen
      title="Revenue (Live provisional)"
      subtitle="Aggregate streams only. No subscriber lists or personal identifiers."
    >
      <Text style={styles.row}>Subscription — provisional — 0 MMK</Text>
      <Text style={styles.row}>Astrologer registration — 0 MMK</Text>
      <Text style={styles.row}>Booking commission — 0 MMK</Text>
      <Text style={styles.row}>Banner / featured — 0 MMK</Text>
      <Text style={styles.row}>Add-ons / courses — 0 MMK</Text>
      <Text style={styles.note}>
        Privacy: this stack must never render user PII.
      </Text>
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  row: {
    fontSize: 15,
    color: colors.ink,
    paddingVertical: 6,
  },
  note: {
    marginTop: 12,
    fontSize: 13,
    color: colors.muted,
    fontStyle: "italic",
  },
});
