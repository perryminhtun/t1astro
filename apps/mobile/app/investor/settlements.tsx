import {
  FOUNDER_SHARE_BP,
  INVESTOR_SHARE_BP,
} from "@t1astro/shared";
import { StyleSheet, Text } from "react-native";

import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { colors } from "@/theme/colors";

export default function InvestorSettlementsScreen() {
  return (
    <PlaceholderScreen
      title="Settlements & 70/30 split"
      subtitle={`History of closed periods. Split bp: investor ${INVESTOR_SHARE_BP}, founder ${FOUNDER_SHARE_BP}.`}
    >
      <Text style={styles.row}>No closed periods yet (placeholder).</Text>
      <Text style={styles.note}>
        Snapshot will include True Net Profit, investor/founder amounts, formula
        version, and ledger root hash — never user PII.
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
    lineHeight: 18,
    color: colors.muted,
  },
});
