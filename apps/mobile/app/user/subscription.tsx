import { MONTHLY_SUBSCRIPTION_MMK, YEARLY_SUBSCRIPTION_MMK } from "@t1astro/shared";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/auth/AuthContext";
import { PaymentInstructions } from "@/components/payments/PaymentInstructions";
import { SlipPicker } from "@/components/payments/SlipPicker";
import {
  Phase2BottomNav,
  usePhase2BottomNavInset,
} from "@/components/Phase2BottomNav";
import { useLocale } from "@/i18n/LocaleContext";
import { useSubscriptionCopy } from "@/i18n/subscriptionStrings";
import type { PaymentSlip } from "@/payments/slip";
import {
  submitSubscriptionApi,
  type PaymentMethod,
  type SubscriptionPlan,
} from "@/services/paymentApi";
import { colors } from "@/theme/colors";

const METHODS: PaymentMethod[] = ["kbzpay", "wavepay", "ayapay", "mmqr"];

export default function SubscriptionScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const copy = useSubscriptionCopy(locale);
  const insets = useSafeAreaInsets();
  const tabInset = usePhase2BottomNavInset();
  const [plan, setPlan] = useState<SubscriptionPlan>("monthly");
  const [method, setMethod] = useState<PaymentMethod>("kbzpay");
  const [transactionId, setTransactionId] = useState("");
  const [slip, setSlip] = useState<PaymentSlip | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const amount =
    plan === "monthly" ? MONTHLY_SUBSCRIPTION_MMK : YEARLY_SUBSCRIPTION_MMK;

  async function onSubmit() {
    const userId = session?.user.id;
    if (!userId || !transactionId.trim() || !slip) {
      setError(copy.validationError);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await submitSubscriptionApi({
        userId,
        plan,
        paymentMethod: method,
        paymentTransactionId: transactionId.trim(),
        paymentSlip: { mimeType: slip.mimeType, base64: slip.base64 },
      });
      setDone(true);
    } catch {
      setError(copy.validationError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.shell}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <Text style={styles.title}>{copy.subscriptionTitle}</Text>
        <Text style={styles.hint}>{copy.subscriptionSubtitle}</Text>
      </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.root, { paddingBottom: 20 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.planRow}>
          <PlanCard
            title={copy.monthlyPlan}
            price={copy.monthlyPrice}
            selected={plan === "monthly"}
            onPress={() => setPlan("monthly")}
          />
          <PlanCard
            title={copy.yearlyPlan}
            price={copy.yearlyPrice}
            selected={plan === "yearly"}
            onPress={() => setPlan("yearly")}
          />
        </View>

        <View style={styles.compare}>
          <View style={styles.compareCol}>
            <Text style={styles.compareTitle}>{copy.freePlan}</Text>
            {copy.freeFeatures.map((item) => (
              <Text key={item} style={styles.feature}>
                • {item}
              </Text>
            ))}
          </View>
          <View style={styles.compareCol}>
            <Text style={styles.compareTitle}>{copy.paidPlan}</Text>
            {copy.paidFeatures.map((item) => (
              <Text key={item} style={styles.feature}>
                • {item}
              </Text>
            ))}
          </View>
        </View>

        <Text style={styles.note}>{copy.bookingSeparateNote}</Text>

        <PaymentInstructions
          amountLabel={`${amount} MMK`}
          copy={{
            title: copy.paymentTitle,
            methods: copy.paymentMethods,
            paymentMethodLabel: copy.paymentMethodLabel,
            accountNameLabel: copy.accountNameLabel,
            walletLabel: copy.walletLabel,
            temporaryNote: copy.temporaryNote,
            noQrNote: copy.noQrNote,
          }}
        />

        <View style={styles.chipRow}>
          {METHODS.map((item) => {
            const on = method === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                onPress={() => setMethod(item)}
                style={[styles.chip, on && styles.chipOn]}
              >
                <Text style={[styles.chipText, on && styles.chipTextOn]}>
                  {item === "kbzpay"
                    ? "KBZPay"
                    : item === "wavepay"
                      ? "WavePay"
                      : item === "ayapay"
                        ? "AYAPay"
                        : "MMQR"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>{copy.transactionId}</Text>
        <TextInput
          value={transactionId}
          onChangeText={setTransactionId}
          autoCapitalize="none"
          style={styles.input}
        />
        <SlipPicker
          label={copy.slipUpload}
          hint={copy.slipHint}
          value={slip}
          onChange={setSlip}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {done ? <Text style={styles.done}>{copy.pendingNote}</Text> : null}

        <Pressable
          accessibilityRole="button"
          disabled={busy || done}
          onPress={() => void onSubmit()}
          style={[styles.submit, (busy || done) && styles.disabled]}
        >
          <Text style={styles.submitText}>
            {busy ? copy.submitting : copy.submit}
          </Text>
        </Pressable>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: tabInset }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.back}
        >
          <Text style={styles.backText}>{copy.back}</Text>
        </Pressable>
      </View>
      <Phase2BottomNav />
    </View>
  );
}

function PlanCard({
  title,
  price,
  selected,
  onPress,
}: {
  title: string;
  price: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.planCard, selected && styles.planCardOn]}
    >
      <Text style={[styles.planTitle, selected && styles.planTitleOn]}>
        {title}
      </Text>
      <Text style={[styles.planPrice, selected && styles.planTitleOn]}>
        {price}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: colors.canvas, position: "relative" },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    backgroundColor: colors.canvas,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 4,
  },
  scroll: { flex: 1 },
  root: { paddingHorizontal: 20, paddingTop: 16, gap: 12 },
  title: { fontSize: 26, fontWeight: "800", color: colors.navy },
  hint: { fontSize: 14, lineHeight: 20, color: colors.muted },
  planRow: { flexDirection: "row", gap: 10 },
  planCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 14,
    gap: 6,
  },
  planCardOn: {
    backgroundColor: colors.navy,
    borderColor: colors.gold,
  },
  planTitle: { fontWeight: "800", color: colors.navy, fontSize: 16 },
  planTitleOn: { color: colors.gold },
  planPrice: { fontWeight: "700", color: colors.ink, fontSize: 15 },
  compare: { flexDirection: "row", gap: 10 },
  compareCol: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 6,
  },
  compareTitle: { fontWeight: "800", color: colors.navy },
  feature: { fontSize: 12, lineHeight: 17, color: colors.ink },
  note: { fontSize: 13, lineHeight: 19, color: colors.ink, fontWeight: "600" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
  },
  chipOn: { backgroundColor: colors.navy },
  chipText: { fontWeight: "700", color: colors.muted },
  chipTextOn: { color: colors.gold },
  label: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    color: colors.muted,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
    color: colors.ink,
  },
  error: { color: "#9B1C1C", fontWeight: "700" },
  done: { color: colors.success, fontWeight: "700", lineHeight: 20 },
  submit: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  submitText: { color: colors.gold, fontWeight: "800", fontSize: 16 },
  disabled: { opacity: 0.6 },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    backgroundColor: colors.canvas,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  back: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.navy,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  backText: {
    color: colors.navy,
    fontWeight: "800",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
