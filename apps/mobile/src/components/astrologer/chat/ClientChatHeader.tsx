import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { AssignedClient } from "@/astrologer/types";
import { westernCompletedAge, weekdayIndexFromDob } from "@/calc/phase1Stub";
import { weekdayName, type UiLocale } from "@/i18n/strings";
import { colors } from "@/theme/colors";

type Labels = {
  birthDate: string;
  mweNan: string;
  westernAge: string;
  birthTime: string;
  birthCity: string;
  notProvided: string;
  clientDetails: string;
  hideDetails: string;
};

type Props = {
  client: AssignedClient | null;
  clientName: string;
  locale: UiLocale;
  labels: Labels;
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Compact header + expandable drawer with client birth facts. */
export function ClientChatHeader({
  client,
  clientName,
  locale,
  labels,
}: Props) {
  /** Collapsed by default so the message list stays usable on small screens. */
  const [open, setOpen] = useState(false);
  const name = client?.displayName ?? clientName;

  if (!client && !clientName) {
    return null;
  }

  const dob = client
    ? {
        day: client.birthDay,
        month: client.birthMonth,
        year: client.birthYear,
      }
    : null;
  const birthDate = dob
    ? `${pad2(dob.day)}/${pad2(dob.month)}/${dob.year}`
    : null;
  const mweNan = dob
    ? weekdayName(locale, weekdayIndexFromDob(dob))
    : null;
  const age = dob ? String(westernCompletedAge(dob)) : null;

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((v) => !v)}
        style={styles.summary}
      >
        <View style={styles.summaryText}>
          <Text style={styles.name}>{name}</Text>
          {birthDate && mweNan && age ? (
            <Text style={styles.summaryLine}>
              {birthDate} · {labels.mweNan} {mweNan} · {labels.westernAge}{" "}
              {age}
            </Text>
          ) : (
            <Text style={styles.summaryLine}>{labels.clientDetails}</Text>
          )}
        </View>
        <Text style={styles.chevron}>{open ? "▴" : "▾"}</Text>
      </Pressable>

      {open && client ? (
        <View style={styles.drawer}>
          <Row label={labels.birthDate} value={birthDate ?? labels.notProvided} />
          <Row label={labels.mweNan} value={mweNan ?? labels.notProvided} />
          <Row label={labels.westernAge} value={age ?? labels.notProvided} />
          {client.birthTime ? (
            <Row label={labels.birthTime} value={client.birthTime} />
          ) : null}
          {client.birthCity ? (
            <Row label={labels.birthCity} value={client.birthCity} />
          ) : null}
          <Text style={styles.hint}>{labels.hideDetails}</Text>
        </View>
      ) : null}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: colors.navy,
  },
  summaryText: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.gold,
  },
  summaryLine: {
    fontSize: 12,
    lineHeight: 16,
    color: "#E8ECF5",
  },
  chevron: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: "700",
  },
  drawer: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  row: {
    gap: 2,
  },
  rowLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.ink,
  },
  hint: {
    marginTop: 2,
    fontSize: 11,
    color: colors.muted,
  },
});
