import { StyleSheet, Text, View } from "react-native";

import type { AssignedClient } from "@/astrologer/types";
import { westernCompletedAge, weekdayIndexFromDob } from "@/calc/phase1Stub";
import { weekdayName, type UiLocale } from "@/i18n/strings";
import { colors } from "@/theme/colors";

type Labels = {
  birthChart: string;
  birthChartSummary: string;
  birthDate: string;
  mweNan: string;
  westernAge: string;
  birthTime: string;
  birthCity: string;
  notProvided: string;
  clientLanguage: string;
};

type Props = {
  client: AssignedClient | null;
  locale: UiLocale;
  labels: Labels;
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

const WEEKDAY_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/**
 * Birth chart + summary for the tablet/browser split pane.
 * Phase 1 math is DOB-only (weekday / မွေးနံ / Western age).
 */
export function BirthChartSummary({ client, locale, labels }: Props) {
  if (!client) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{labels.birthChart}</Text>
        <Text style={styles.muted}>{labels.notProvided}</Text>
      </View>
    );
  }

  const dob = {
    day: client.birthDay,
    month: client.birthMonth,
    year: client.birthYear,
  };
  const weekday = weekdayIndexFromDob(dob);
  const birthDate = `${pad2(dob.day)}/${pad2(dob.month)}/${dob.year}`;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{labels.birthChart}</Text>
      <Text style={styles.subtitle}>{labels.birthChartSummary}</Text>
      <View style={styles.weekRow}>
        {WEEKDAY_SHORT.map((d, i) => (
          <View
            key={d}
            style={[styles.dayCell, i === weekday && styles.dayCellActive]}
          >
            <Text
              style={[styles.dayText, i === weekday && styles.dayTextActive]}
            >
              {d}
            </Text>
          </View>
        ))}
      </View>
      <Row label={labels.birthDate} value={birthDate} />
      <Row label={labels.mweNan} value={weekdayName(locale, weekday)} />
      <Row
        label={labels.westernAge}
        value={String(westernCompletedAge(dob))}
      />
      <Row
        label={labels.birthTime}
        value={client.birthTime ?? labels.notProvided}
      />
      <Row
        label={labels.birthCity}
        value={client.birthCity ?? labels.notProvided}
      />
      <Row
        label={labels.clientLanguage}
        value={client.preferredLang === "zh" ? "zh-CN" : client.preferredLang}
      />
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
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.navy,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.muted,
  },
  weekRow: {
    flexDirection: "row",
    gap: 4,
  },
  dayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: colors.canvas,
  },
  dayCellActive: {
    backgroundColor: colors.navy,
  },
  dayText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.muted,
  },
  dayTextActive: {
    color: colors.gold,
  },
  row: {
    gap: 2,
  },
  rowLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    color: colors.muted,
  },
  rowValue: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
  muted: {
    color: colors.muted,
    fontSize: 13,
  },
});
