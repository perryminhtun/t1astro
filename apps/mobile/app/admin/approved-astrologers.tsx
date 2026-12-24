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

import { LocaleSwitch } from "@/components/LocaleSwitch";
import { useLocale } from "@/i18n/LocaleContext";
import { useAdminCopy } from "@/i18n/adminStrings";
import { formatMmk } from "@/marketplace/formatMmk";
import {
  archiveApprovedAstrologer,
  editApprovedAstrologer,
  fetchApprovedAstrologers,
  setApprovedAstrologerStatus,
  type ApprovedAstrologerRow,
  type ApprovedAstrologerStatusFilter,
} from "@/services/approvedAstrologersApi";
import { colors } from "@/theme/colors";

const FILTERS: ApprovedAstrologerStatusFilter[] = [
  "all",
  "active",
  "suspended",
];

function formatExpiry(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toISOString().slice(0, 10);
}

function splitList(value: string): string[] {
  return value
    .split(/[,،]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export default function ApprovedAstrologersScreen() {
  const { locale } = useLocale();
  const copy = useAdminCopy(locale);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<ApprovedAstrologerStatusFilter>("all");
  const [rows, setRows] = useState<ApprovedAstrologerRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<ApprovedAstrologerRow | null>(null);
  const [editing, setEditing] = useState<ApprovedAstrologerRow | null>(null);
  const [archiving, setArchiving] = useState<ApprovedAstrologerRow | null>(
    null,
  );
  const [form, setForm] = useState({
    displayName: "",
    phone: "",
    city: "",
    experienceYears: "",
    specialties: "",
    languages: "",
    bio: "",
    payoutMethod: "",
    payoutAccountName: "",
    payoutAccountNumber: "",
  });

  const reload = useCallback(async () => {
    setError(null);
    try {
      const result = await fetchApprovedAstrologers({
        q: q.trim(),
        status,
      });
      setRows(result.astrologers);
    } catch {
      setError(copy.loadError);
    }
  }, [q, status, copy.loadError]);

  useEffect(() => {
    void reload();
  }, [reload]);

  function openEdit(row: ApprovedAstrologerRow) {
    setEditing(row);
    setForm({
      displayName: row.displayName,
      phone: row.phoneE164 ?? "",
      city: row.cityRegion,
      experienceYears: String(row.experienceYears),
      specialties: row.specialties.join(", "),
      languages: row.languages.join(", "),
      bio: row.bio,
      payoutMethod: row.payoutMethod,
      payoutAccountName: row.payoutAccountName,
      payoutAccountNumber: row.payoutAccountNumber,
    });
  }

  async function onSave() {
    if (!editing) return;
    setBusyId(editing.id);
    setError(null);
    try {
      await editApprovedAstrologer(editing.id, {
        displayName: form.displayName.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        experienceYears: Number(form.experienceYears),
        specialties: splitList(form.specialties),
        languages: splitList(form.languages),
        bio: form.bio.trim(),
        payoutAccount: {
          payoutMethod: form.payoutMethod.trim(),
          payoutAccountName: form.payoutAccountName.trim(),
          payoutAccountNumber: form.payoutAccountNumber.trim(),
        },
      });
      setEditing(null);
      await reload();
    } catch {
      setError(copy.saveError);
    } finally {
      setBusyId(null);
    }
  }

  async function onToggleStatus(row: ApprovedAstrologerRow) {
    setBusyId(row.id);
    setError(null);
    try {
      await setApprovedAstrologerStatus(
        row.id,
        row.listingStatus === "active" ? "suspended" : "active",
      );
      await reload();
    } catch {
      setError(copy.saveError);
    } finally {
      setBusyId(null);
    }
  }

  async function onArchive() {
    if (!archiving) return;
    setBusyId(archiving.id);
    setError(null);
    try {
      await archiveApprovedAstrologer(archiving.id);
      setArchiving(null);
      await reload();
    } catch {
      setError(copy.saveError);
    } finally {
      setBusyId(null);
    }
  }

  const filterLabel = (value: ApprovedAstrologerStatusFilter) => {
    if (value === "active") return copy.filterActive;
    if (value === "suspended") return copy.filterSuspended;
    return copy.filterAll;
  };

  return (
    <ScrollView contentContainerStyle={styles.root}>
      <View style={styles.top}>
        <Text style={styles.title}>{copy.approvedTitle}</Text>
        <LocaleSwitch />
      </View>
      <Text style={styles.hint}>{copy.approvedHint}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder={copy.searchPlaceholder}
        placeholderTextColor={colors.muted}
        style={styles.input}
        autoCapitalize="none"
      />
      <View style={styles.chips}>
        {FILTERS.map((item) => (
          <Pressable
            key={item}
            onPress={() => setStatus(item)}
            style={[styles.chip, status === item && styles.chipOn]}
          >
            <Text
              style={[styles.chipText, status === item && styles.chipTextOn]}
            >
              {filterLabel(item)}
            </Text>
          </Pressable>
        ))}
      </View>

      {rows.length === 0 ? (
        <Text style={styles.empty}>{copy.empty}</Text>
      ) : (
        rows.map((row) => (
          <View key={row.id} style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.name}>{row.displayName}</Text>
              <Text
                style={[
                  styles.badge,
                  row.listingStatus === "suspended"
                    ? styles.badgeOff
                    : styles.badgeOn,
                ]}
              >
                {row.listingStatus === "suspended"
                  ? copy.statusSuspended
                  : copy.statusActive}
              </Text>
            </View>
            <Text style={styles.meta}>
              {copy.city}: {row.cityRegion}
            </Text>
            <Text style={styles.meta}>
              {copy.experience}: {copy.years(row.experienceYears)}
            </Text>
            <Text style={styles.meta}>
              {copy.specialties}: {row.specialties.join(", ")}
            </Text>
            <Text style={styles.meta}>
              {copy.annualFeeExpiry}: {formatExpiry(row.annualFeeExpiryDate)}
            </Text>
            <Text style={styles.account}>
              {copy.payoutMethodAccount}: {row.payoutAccount}
            </Text>
            <Text style={styles.meta}>
              {copy.pendingPayout}: {formatMmk(row.pendingPayout90pctMmk, locale)}{" "}
              {copy.mmk}
            </Text>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setViewing(row)}
                style={styles.secondary}
              >
                <Text style={styles.secondaryText}>{copy.view}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={busyId === row.id}
                onPress={() => openEdit(row)}
                style={styles.secondary}
              >
                <Text style={styles.secondaryText}>{copy.edit}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={busyId === row.id}
                onPress={() => void onToggleStatus(row)}
                style={styles.primary}
              >
                <Text style={styles.primaryText}>
                  {row.listingStatus === "active" ? copy.suspend : copy.activate}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={busyId === row.id}
                onPress={() => setArchiving(row)}
                style={styles.danger}
              >
                <Text style={styles.dangerText}>{copy.archive}</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}

      <Modal visible={viewing != null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.name}>{viewing?.displayName}</Text>
            <Text style={styles.meta}>
              {copy.phone}: {viewing?.phoneE164 ?? "—"}
            </Text>
            <Text style={styles.meta}>
              {copy.city}: {viewing?.cityRegion}
            </Text>
            <Text style={styles.meta}>
              {copy.experience}:{" "}
              {viewing ? copy.years(viewing.experienceYears) : "—"}
            </Text>
            <Text style={styles.meta}>
              {copy.specialties}: {viewing?.specialties.join(", ")}
            </Text>
            <Text style={styles.meta}>
              {copy.languages}: {viewing?.languages.join(", ")}
            </Text>
            <Text style={styles.meta}>
              {copy.bio}: {viewing?.bio}
            </Text>
            <Text style={styles.meta}>
              {copy.annualFeeExpiry}:{" "}
              {formatExpiry(viewing?.annualFeeExpiryDate ?? null)}
            </Text>
            <Text style={styles.account}>
              {copy.payoutMethodAccount}: {viewing?.payoutAccount}
            </Text>
            <Text style={styles.meta}>
              {copy.pendingPayout}:{" "}
              {formatMmk(viewing?.pendingPayout90pctMmk ?? 0, locale)} {copy.mmk}
            </Text>
            <Pressable
              onPress={() => setViewing(null)}
              style={styles.primary}
            >
              <Text style={styles.primaryText}>{copy.close}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={editing != null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modal}>
            <Text style={styles.name}>{copy.edit}</Text>
            {(
              [
                ["displayName", copy.name],
                ["phone", copy.phone],
                ["city", copy.city],
                ["experienceYears", copy.experience],
                ["specialties", copy.specialties],
                ["languages", copy.languages],
                ["bio", copy.bio],
                ["payoutMethod", copy.payoutMethod],
                ["payoutAccountName", copy.payoutAccountName],
                ["payoutAccountNumber", copy.payoutAccount],
              ] as const
            ).map(([key, label]) => (
              <View key={key} style={styles.field}>
                <Text style={styles.label}>{label}</Text>
                <TextInput
                  value={form[key]}
                  onChangeText={(value) =>
                    setForm((current) => ({ ...current, [key]: value }))
                  }
                  style={[styles.input, key === "bio" && styles.bio]}
                  multiline={key === "bio"}
                  autoCapitalize="none"
                />
              </View>
            ))}
            <View style={styles.modalRow}>
              <Pressable onPress={() => setEditing(null)} style={styles.secondary}>
                <Text style={styles.secondaryText}>{copy.cancel}</Text>
              </Pressable>
              <Pressable
                disabled={busyId != null}
                onPress={() => void onSave()}
                style={styles.primary}
              >
                <Text style={styles.primaryText}>{copy.save}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={archiving != null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.name}>{copy.archiveTitle}</Text>
            <Text style={styles.hint}>{copy.archiveBody}</Text>
            <View style={styles.modalRow}>
              <Pressable
                onPress={() => setArchiving(null)}
                style={styles.secondary}
              >
                <Text style={styles.secondaryText}>{copy.cancel}</Text>
              </Pressable>
              <Pressable
                disabled={busyId != null}
                onPress={() => void onArchive()}
                style={styles.danger}
              >
                <Text style={styles.dangerText}>{copy.archiveConfirm}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 16, gap: 10, backgroundColor: colors.canvas, paddingBottom: 40 },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  title: { fontSize: 22, fontWeight: "800", color: colors.navy, flex: 1 },
  hint: { fontSize: 13, lineHeight: 18, color: colors.muted },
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
  bio: { minHeight: 80, textAlignVertical: "top" },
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 6,
  },
  cardHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  name: { fontWeight: "800", color: colors.navy, fontSize: 16, flex: 1 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: "hidden",
    fontWeight: "800",
    fontSize: 12,
  },
  badgeOn: { backgroundColor: "#E5F4EF", color: colors.success },
  badgeOff: { backgroundColor: "#F8E8E8", color: "#9B1C1C" },
  meta: { color: colors.ink, fontSize: 13 },
  account: { color: colors.navy, fontSize: 13, fontWeight: "700" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
  primary: {
    backgroundColor: colors.navy,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  primaryText: { color: colors.gold, fontWeight: "800" },
  secondary: {
    backgroundColor: "#EEF1F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  secondaryText: { color: colors.navy, fontWeight: "800" },
  danger: {
    backgroundColor: "#F8E8E8",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  dangerText: { color: "#9B1C1C", fontWeight: "800" },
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
  field: { gap: 4 },
  label: { fontSize: 12, fontWeight: "700", color: colors.muted },
});
