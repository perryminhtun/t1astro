import { StyleSheet, Text } from "react-native";

import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { colors } from "@/theme/colors";

export default function InvestorExpensesScreen() {
  return (
    <PlaceholderScreen
      title="Itemized expenses"
      subtitle="Category aggregates + funding_source (capital | revenue). Receipt detail policy TBD."
    >
      <Text style={styles.row}>Marketing / ads — capital — placeholder</Text>
      <Text style={styles.row}>AI API — capital — placeholder</Text>
      <Text style={styles.row}>Infra hosting share — capital — placeholder</Text>
      <Text style={styles.row}>Founder labour (aggregate) — capital — placeholder</Text>
      <Text style={styles.row}>Development / other direct — placeholder</Text>
      <Text style={styles.note}>
        No user names, DOB, chat, or raw personal records.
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
