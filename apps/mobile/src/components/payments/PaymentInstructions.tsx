import {
  T1_ASTRO_RECEIVING_ACCOUNT_NAME,
  T1_ASTRO_RECEIVING_WALLET,
} from "@t1astro/shared";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";

type Copy = {
  title: string;
  methods: string;
  paymentMethodLabel: string;
  accountNameLabel: string;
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
    <View
      collapsable={false}
      style={styles.card}
      testID="receiving-account-card"
    >
      <Text style={styles.title}>{copy.title}</Text>
      <Text style={styles.amount}>{amountLabel}</Text>
      <View style={styles.detail}>
        <Text style={styles.label}>{copy.paymentMethodLabel}</Text>
        <Text style={styles.methods}>{copy.methods}</Text>
      </View>
      <View style={styles.detail}>
        <Text style={styles.label}>{copy.accountNameLabel}</Text>
        <Text style={styles.accountName}>{T1_ASTRO_RECEIVING_ACCOUNT_NAME}</Text>
      </View>
      <View style={styles.detail}>
        <Text style={styles.label}>{copy.walletLabel}</Text>
        <Text style={styles.wallet} selectable>
          {T1_ASTRO_RECEIVING_WALLET}
        </Text>
      </View>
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
    gap: 8,
    flexShrink: 0,
    overflow: "visible",
  },
  title: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "800",
    color: colors.navy,
  },
  amount: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "800",
    color: colors.gold,
  },
  detail: {
    gap: 4,
    flexShrink: 0,
  },
  methods: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    color: colors.ink,
  },
  label: {
    fontSize: 11,
    lineHeight: 18,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  accountName: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "800",
    color: colors.navy,
  },
  wallet: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "800",
    color: colors.navy,
    letterSpacing: 0.6,
  },
  note: {
    fontSize: 13,
    lineHeight: 22,
    color: colors.ink,
  },
});
