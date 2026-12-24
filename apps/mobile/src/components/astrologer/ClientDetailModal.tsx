import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import type { AssignedClient } from "@/astrologer/types";
import { westernCompletedAge, weekdayIndexFromDob } from "@/calc/phase1Stub";
import { ChartResultView } from "@/components/astrologer/ChartResultView";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { weekdayName, type UiLocale } from "@/i18n/strings";
import { colors } from "@/theme/colors";
import type { AstroChartResult } from "@/utils/astroChartCalculator";

type Labels = {
  birthDate: string;
  mweNan: string;
  westernAge: string;
  birthTime: string;
  birthCity: string;
  notProvided: string;
  assignedBy: string;
  close: string;
  savedChart?: string;
  assignment: (source: AssignedClient["assignmentSource"]) => string;
};

type Props = {
  client: AssignedClient | null;
  locale: UiLocale;
  labels: Labels;
  onClose: () => void;
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function ClientDetailModal({
  client,
  locale,
  labels,
  onClose,
}: Props) {
  const copy = useAstrologerCopy(locale);
  if (!client) return null;

  const savedChart = isSavedChart(client.chart) ? client.chart : null;

  const dob = {
    day: client.birthDay,
    month: client.birthMonth,
    year: client.birthYear,
  };
  const age = westernCompletedAge(dob);
  const mweNan = weekdayName(locale, weekdayIndexFromDob(dob));
  const birthDate = `${pad2(client.birthDay)}/${pad2(client.birthMonth)}/${client.birthYear}`;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={!!client}
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <ScrollView contentContainerStyle={styles.sheetBody}>
          <Text style={styles.name}>{client.displayName}</Text>
          {savedChart ? (
            <ChartResultView
              chart={savedChart}
              notes={client.notes ?? ""}
              copy={copy}
              readOnlyNotes
            />
          ) : null}
          <Row label={labels.birthDate} value={birthDate} />
          <Row label={labels.mweNan} value={mweNan} />
          <Row label={labels.westernAge} value={String(age)} />
          <Row
            label={labels.birthTime}
            value={client.birthTime ?? labels.notProvided}
          />
          <Row
            label={labels.birthCity}
            value={client.birthCity ?? labels.notProvided}
          />
          {client.latitude != null && client.longitude != null ? (
            <Row
              label="Latitude / Longitude"
              value={`${client.latitude}, ${client.longitude}`}
            />
          ) : null}
          {client.luckyNumber != null ? (
            <Row label="Lucky Number" value={String(client.luckyNumber)} />
          ) : null}
          {client.luckyColorName ? (
            <Row label="Lucky Color" value={client.luckyColorName} />
          ) : null}
          {!savedChart && client.readingText ? (
            <Row label={labels.savedChart ?? "Chart"} value={client.readingText} />
          ) : null}
          {client.notes && !savedChart ? (
            <Row label={copy.chartTabNotes} value={client.notes} />
          ) : null}
          <Row
            label={labels.assignedBy}
            value={labels.assignment(client.assignmentSource)}
          />
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={styles.closeBtn}
          >
            <Text style={styles.closeText}>{labels.close}</Text>
          </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function isSavedChart(value: AssignedClient["chart"]): value is AstroChartResult {
  return Boolean(
    value &&
      typeof value === "object" &&
      "lagnaAndPlanets" in value &&
      "summary" in value,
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
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15,26,58,0.45)",
    justifyContent: "center",
    padding: 24,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 18,
    gap: 10,
    maxHeight: "88%",
    borderWidth: 1,
    borderColor: colors.border,
  },
  sheetBody: {
    gap: 10,
    paddingTop: 4,
    paddingBottom: 8,
  },
  name: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.navy,
    marginBottom: 4,
  },
  row: {
    gap: 2,
  },
  rowLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: colors.muted,
  },
  rowValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.ink,
  },
  closeBtn: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  closeText: {
    color: colors.gold,
    fontWeight: "700",
  },
});
