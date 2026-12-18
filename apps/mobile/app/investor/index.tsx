import {
  FOUNDER_SHARE_BP,
  INVESTOR_SHARE_BP,
} from "@t1astro/shared";
import { StyleSheet, Text, View } from "react-native";

import { NavLink } from "@/components/NavLink";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";
import { colors } from "@/theme/colors";

/**
 * Investor Mode — read-only aggregates only.
 * NEVER show user PII (names, DOB, chat, raw ledger rows).
 * Profit split = Investor 70% / Founder 30% (D47).
 */
export default function InvestorOverviewScreen() {
  const investorPct = INVESTOR_SHARE_BP / 100;
  const founderPct = FOUNDER_SHARE_BP / 100;

  return (
    <PlaceholderScreen
      title="Investor Overview"
      subtitle="Read-only. True Net Profit + Capital Pool (placeholder numbers). No user PII."
    >
      <View style={styles.card}>
        <Text style={styles.cardLabel}>True Net Profit</Text>
        <Text style={styles.cardValue}>0 MMK</Text>
        <Text style={styles.cardHint}>
          Phase 1 revenue may be zero; capital burn shown separately.
        </Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Profit split (D47)</Text>
        <Text style={styles.cardValue}>
          Investor {investorPct}% / Founder {founderPct}%
        </Text>
        <Text style={styles.cardHint}>
          Not 80/20. Remainder rounding → Founder.
        </Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Live (provisional)</Text>
        <Text style={styles.cardHint}>
          Freshness / &quot;as of&quot; labels land with ledger APIs. Aggregates
          only — never names, DOB, or chat.
        </Text>
      </View>
      <NavLink href="/investor/revenue" label="Real-time / provisional revenue" />
      <NavLink href="/investor/expenses" label="Itemized expenses" />
      <NavLink
        href="/investor/settlements"
        label="70/30 split & settlement history"
      />
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 8,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d7e0dc",
    gap: 4,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    color: colors.muted,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.ink,
  },
  cardHint: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
});
