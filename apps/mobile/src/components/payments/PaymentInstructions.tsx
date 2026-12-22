import { T1_ASTRO_RECEIVING_WALLET } from "@t1astro/shared";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";

type Copy = {
  title: string;
  methods: string;
  walletLabel: string;
  temporaryNote: string;
  noQrNote: string;
};

export function PaymentInstructions({
  amountLabel,
  copy,
}: {
  amountLabel: string;
  copy: Copy;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{copy.title}</Text>
      <Text style={styles.amount}>{amountLabel}</Text>
      <Text style={styles.methods}>{copy.methods}</Text>
      <Text style={styles.label}>{copy.walletLabel}</Text>
      <Text style={styles.wallet} selectable>
        {T1_ASTRO_RECEIVING_WALLET}
      </Text>
      <Text style={styles.note}>{copy.temporaryNote}</Text>
      <Text style={styles.note}>{copy.noQrNote}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.navy,
  },
  amount: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.gold,
  },
  methods: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  label: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  wallet: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.navy,
    letterSpacing: 0.6,
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
});
