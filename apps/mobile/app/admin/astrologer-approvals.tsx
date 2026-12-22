import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  fetchPendingRegistrationsAdmin,
  fetchPendingSubscriptionsAdmin,
  reviewRegistrationAdmin,
  reviewSubscriptionAdmin,
  type AdminRegistrationRow,
  type AdminSubscriptionRow,
} from "@/services/paymentApi";
import { colors } from "@/theme/colors";

export default function AstrologerApprovalsScreen() {
  const [apps, setApps] = useState<AdminRegistrationRow[]>([]);
  const [subs, setSubs] = useState<AdminSubscriptionRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [reg, sub] = await Promise.all([
        fetchPendingRegistrationsAdmin(),
        fetchPendingSubscriptionsAdmin(),
      ]);
      setApps(reg.applications);
      setSubs(sub.subscriptions);
    } catch {
      setError("Could not load pending applications.");
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function onReviewApp(id: string, decision: "approved" | "rejected") {
    setBusyId(id);
    try {
      await reviewRegistrationAdmin(id, decision);
      await reload();
    } catch {
      setError("Review failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function onReviewSub(id: string, decision: "verified" | "rejected") {
    setBusyId(id);
    try {
      await reviewSubscriptionAdmin(id, decision);
      await reload();
    } catch {
      setError("Review failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <Text style={styles.title}>Astrologer approvals</Text>
      <Text style={styles.hint}>
        Pending applications stay locked until an admin reviews the payment
        slip. Nothing is auto-approved.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.section}>Astrologer applications</Text>
      {apps.length === 0 ? (
        <Text style={styles.empty}>No pending astrologer applications.</Text>
      ) : (
        apps.map((row) => (
          <View key={row.id} style={styles.card}>
            <Text style={styles.name}>{row.displayName}</Text>
            <Text style={styles.meta}>
              {row.cityRegion} · {row.paymentMethod} · {row.registrationFeeMmk}{" "}
              MMK
            </Text>
            <Text style={styles.meta}>Txn {row.paymentTransactionId}</Text>
            {row.paymentSlip ? (
              <Image
                source={{
                  uri: `data:${row.paymentSlip.mimeType};base64,${row.paymentSlip.base64}`,
                }}
                style={styles.slip}
              />
            ) : null}
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                disabled={busyId === row.id}
                onPress={() => void onReviewApp(row.id, "approved")}
                style={styles.approve}
              >
                <Text style={styles.approveText}>Approve</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={busyId === row.id}
                onPress={() => void onReviewApp(row.id, "rejected")}
                style={styles.reject}
              >
                <Text style={styles.rejectText}>Reject</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}

      <Text style={styles.section}>Subscription payments</Text>
      {subs.length === 0 ? (
        <Text style={styles.empty}>No pending subscription payments.</Text>
      ) : (
        subs.map((row) => (
          <View key={row.id} style={styles.card}>
            <Text style={styles.name}>
              {row.plan} · {row.amountMmk} MMK
            </Text>
            <Text style={styles.meta}>
              {row.userId} · {row.paymentMethod}
            </Text>
            <Text style={styles.meta}>Txn {row.paymentTransactionId}</Text>
            {row.paymentSlip ? (
              <Image
                source={{
                  uri: `data:${row.paymentSlip.mimeType};base64,${row.paymentSlip.base64}`,
                }}
                style={styles.slip}
              />
            ) : null}
            <View style={styles.row}>
              <Pressable
                accessibilityRole="button"
                disabled={busyId === row.id}
                onPress={() => void onReviewSub(row.id, "verified")}
                style={styles.approve}
              >
                <Text style={styles.approveText}>Verify Premium</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={busyId === row.id}
                onPress={() => void onReviewSub(row.id, "rejected")}
                style={styles.reject}
              >
                <Text style={styles.rejectText}>Reject</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 16, gap: 10, backgroundColor: colors.canvas },
  title: { fontSize: 22, fontWeight: "800", color: colors.navy },
  hint: { fontSize: 13, lineHeight: 18, color: colors.muted },
  section: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "800",
    color: colors.navy,
  },
  empty: { color: colors.muted },
  error: { color: "#9B1C1C", fontWeight: "700" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 6,
  },
  name: { fontWeight: "800", color: colors.navy, fontSize: 16 },
  meta: { color: colors.ink, fontSize: 13 },
  slip: { width: "100%", height: 140, borderRadius: 8, backgroundColor: "#EEF1F6" },
  row: { flexDirection: "row", gap: 8, marginTop: 6 },
  approve: {
    backgroundColor: colors.navy,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  approveText: { color: colors.gold, fontWeight: "800" },
  reject: {
    backgroundColor: "#EEF1F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  rejectText: { color: colors.navy, fontWeight: "800" },
});
