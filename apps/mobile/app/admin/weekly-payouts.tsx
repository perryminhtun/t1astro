import { useCallback, useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAuth } from "@/auth/AuthContext";
import {
  fetchAdminPayoutQueue,
  markAdminPayoutPaid,
  runAdminWeeklyPayoutBatches,
  type AdminPayoutBatchRow,
} from "@/services/payoutApi";
import { colors } from "@/theme/colors";

const METHODS = ["", "kbzpay", "wavepay", "ayapay", "mmqr", "bank"] as const;

export default function WeeklyPayoutQueueScreen() {
  const { session } = useAuth();
  const [q, setQ] = useState("");
  const [method, setMethod] = useState("");
  const [weekLabel, setWeekLabel] = useState("");
  const [rows, setRows] = useState<AdminPayoutBatchRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState<AdminPayoutBatchRow | null>(null);
  const [transferRef, setTransferRef] = useState("");

  const reload = useCallback(async () => {
    setError(null);
    try {
      const queue = await fetchAdminPayoutQueue({
        q: q.trim(),
        method,
        status: "payout_pending",
      });
      setWeekLabel(
        `${queue.weekStartDate} → ${queue.weekEndDate} · ${queue.cutoff}`,
      );
      setRows(queue.batches);
    } catch {
      setError("Could not load the weekly payout queue.");
    }
  }, [q, method]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function onCreateBatches() {
    setBusy(true);
    try {
      await runAdminWeeklyPayoutBatches();
      await reload();
    } catch {
      setError("Could not create previous-week payout batches.");
    } finally {
      setBusy(false);
    }
  }

  async function onConfirmPaid() {
    if (!paying) return;
    const ref = transferRef.trim();
    if (!ref) {
      setError("transfer_ref is required.");
      return;
    }
    setBusy(true);
    try {
      await markAdminPayoutPaid(
        paying.id,
        ref,
        session?.user.id ?? "dev-admin",
      );
      setPaying(null);
      setTransferRef("");
      await reload();
    } catch {
      setError("Could not mark the payout as paid out.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <Text style={styles.title}>Weekly Payout Queue</Text>
      <Text style={styles.hint}>
        Pending 90% payouts for the previous Monday–Sunday week. Nothing is
        marked paid automatically.
      </Text>
      {weekLabel ? <Text style={styles.week}>{weekLabel}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Filter by astrologer"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <View style={styles.chips}>
        {METHODS.map((item) => (
          <Pressable
            key={item || "all"}
            onPress={() => setMethod(item)}
            style={[styles.chip, method === item && styles.chipOn]}
          >
            <Text style={[styles.chipText, method === item && styles.chipTextOn]}>
              {item ? item.toUpperCase() : "ALL"}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={() => void onCreateBatches()}
        style={styles.create}
      >
        <Text style={styles.createText}>Create previous-week batches</Text>
      </Pressable>

      {rows.length === 0 ? (
        <Text style={styles.empty}>No pending weekly payouts.</Text>
      ) : (
        rows.map((row) => (
          <View key={row.id} style={styles.card}>
            <Text style={styles.name}>{row.displayName}</Text>
            <Text style={styles.meta}>
              Gross {row.totalGrossMmk} MMK · 10% {row.commission10pctMmk} MMK ·
              90% payout {row.netPayout90pctMmk} MMK
            </Text>
            <Text style={styles.meta}>Status {row.status}</Text>
            <Text style={styles.account}>
              Payout account: {(row.payoutMethod ?? "—").toUpperCase()} ·{" "}
              {row.payoutAccountName ?? "—"} · {row.payoutAccountNumber ?? "—"}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setPaying(row);
                setTransferRef("");
                setError(null);
              }}
              style={styles.pay}
            >
              <Text style={styles.payText}>Mark as Paid Out</Text>
            </Pressable>
          </View>
        ))
      )}

      <Modal visible={paying != null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.name}>Mark as Paid Out</Text>
            <Text style={styles.hint}>
              Enter the transfer_ref (transaction id) before confirming.
            </Text>
            <TextInput
              value={transferRef}
              onChangeText={setTransferRef}
              placeholder="transfer_ref"
              placeholderTextColor={colors.muted}
              style={styles.input}
              autoCapitalize="none"
            />
            <View style={styles.modalRow}>
              <Pressable
                onPress={() => {
                  setPaying(null);
                  setTransferRef("");
                }}
                style={styles.cancel}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                disabled={busy || !transferRef.trim()}
                onPress={() => void onConfirmPaid()}
                style={[
                  styles.pay,
                  (!transferRef.trim() || busy) && styles.disabled,
                ]}
              >
                <Text style={styles.payText}>Confirm paid out</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 16, gap: 10, backgroundColor: colors.canvas },
  title: { fontSize: 22, fontWeight: "800", color: colors.navy },
  hint: { fontSize: 13, lineHeight: 18, color: colors.muted },
  week: { fontSize: 13, fontWeight: "700", color: colors.navy },
  error: { color: "#9B1C1C", fontWeight: "700" },
  empty: { color: colors.muted },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    backgroundColor: colors.surface,
    color: colors.ink,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#EEF1F6",
  },
  chipOn: { backgroundColor: colors.navy },
  chipText: { fontSize: 12, fontWeight: "700", color: colors.muted },
  chipTextOn: { color: colors.gold },
  create: {
    alignSelf: "flex-start",
    backgroundColor: colors.navy,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createText: { color: colors.gold, fontWeight: "800" },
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
  account: { color: colors.navy, fontSize: 13, fontWeight: "700" },
  pay: {
    alignSelf: "flex-start",
    backgroundColor: colors.navy,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  payText: { color: colors.gold, fontWeight: "800" },
  disabled: { opacity: 0.45 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,26,58,0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modal: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  modalRow: { flexDirection: "row", gap: 8, justifyContent: "flex-end" },
  cancel: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
  },
  cancelText: { color: colors.navy, fontWeight: "800" },
});
