import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import type { AstrologerDict } from "@/i18n/astrologerStrings";
import { colors } from "@/theme/colors";
import type { AstroChartResult } from "@/utils/astroChartCalculator";

type TabId = "summary" | "planets" | "mahabote" | "notes";

type Props = {
  chart: AstroChartResult;
  notes: string;
  copy: AstrologerDict;
  saved?: boolean;
  saving?: boolean;
  readOnlyNotes?: boolean;
  onNotesChange?: (value: string) => void;
  onSave?: () => void;
  onRecalculate?: () => void;
};

export function ChartResultView({
  chart,
  notes,
  copy,
  saved,
  saving,
  readOnlyNotes,
  onNotesChange,
  onSave,
  onRecalculate,
}: Props) {
  const [tab, setTab] = useState<TabId>("summary");
  const input = chart.input;
  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "summary", label: copy.chartTabSummary },
    { id: "planets", label: copy.chartTabPlanets },
    { id: "mahabote", label: copy.chartTabMahabote },
    { id: "notes", label: copy.chartTabNotes },
  ];

  return (
    <View style={styles.stack}>
      <AstroSectionCard title={copy.chartResultTitle}>
        <Text style={styles.name}>{input.name}</Text>
        <Text style={styles.body}>
          {pad(input.day)}/{pad(input.month)}/{input.year} · {input.time}
        </Text>
        <Text style={styles.body}>{input.placeName}</Text>
        <Text style={styles.meta}>
          {input.lat}, {input.lon} · {input.timezone}
        </Text>
        <View style={styles.badges}>
          <Badge label={copy.chartLagna} value={chart.summary.lagnaSummary} />
          <Badge label={copy.chartWeekday} value={chart.summary.weekdayName} />
          <Badge label={copy.chartMahabote} value={chart.summary.mahaboteSummary} />
        </View>
        {onSave || onRecalculate ? (
          <View style={styles.actions}>
            {onSave ? (
              <Pressable
                disabled={saving}
                onPress={onSave}
                style={[styles.btn, styles.btnPrimary]}
              >
                <Text style={[styles.btnText, styles.btnPrimaryText]}>{copy.chartSave}</Text>
              </Pressable>
            ) : null}
            {onRecalculate ? (
              <Pressable onPress={onRecalculate} style={styles.btn}>
                <Text style={styles.btnText}>{copy.chartRecalculate}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {saved ? <Text style={styles.saved}>{copy.chartSaved}</Text> : null}
      </AstroSectionCard>

      <View style={styles.tabs}>
        {tabs.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === item.id }}
            accessibilityLabel={item.label}
            onPress={() => setTab(item.id)}
            style={[styles.chip, tab === item.id && styles.chipOn]}
          >
            <Text style={[styles.chipText, tab === item.id && styles.chipTextOn]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === "summary" ? (
        <AstroSectionCard title={copy.chartTabSummary}>
          <Text style={styles.body}>
            {copy.chartLagna}: {chart.summary.lagnaSummary}
          </Text>
          <Text style={styles.body}>
            {copy.chartWeekday}: {chart.summary.weekdayName}
          </Text>
          <Text style={styles.body}>
            {copy.chartMahabote}: {chart.summary.mahaboteSummary}
          </Text>
          <Text style={styles.body}>
            Lahiri {chart.ayanamsa.degrees.toFixed(4)}°
          </Text>
          {chart.lagnaAndPlanets.planets.slice(0, 3).map((planet) => (
            <Text key={planet.id} style={styles.body}>
              {planet.name}: {planet.signName} · {copy.chartLagna} {planet.house}
            </Text>
          ))}
        </AstroSectionCard>
      ) : null}

      {tab === "planets" ? (
        <AstroSectionCard title={copy.chartTabPlanets}>
          <Text style={styles.body}>
            {copy.chartLagna}: {chart.lagnaAndPlanets.lagna.signName}{" "}
            {chart.lagnaAndPlanets.lagna.degreeInSign.toFixed(2)}°
          </Text>
          {chart.lagnaAndPlanets.planets.map((planet) => (
            <View key={planet.id} style={styles.planet}>
              <Text style={styles.planetTitle}>
                {planet.name} · {planet.signName} {planet.degreeInSign.toFixed(2)}°
              </Text>
              <Text style={styles.meta}>{planet.ride}</Text>
              <Text style={styles.meta}>{planet.step}</Text>
            </View>
          ))}
        </AstroSectionCard>
      ) : null}

      {tab === "mahabote" ? (
        <View style={styles.mahaboteBlock}>
          <AstroSectionCard title={copy.chartTabMahabote}>
            {chart.mahabote.status === "ready" ? (
              <>
                <Text style={styles.body}>
                  မြန်မာနှစ် {chart.mahabote.myanmarYear} · အကြွင်း {chart.mahabote.remainder}
                </Text>
                <Text style={styles.body}>
                  {copy.chartWeekday}: {chart.mahabote.birthWeekdayName} · {chart.mahabote.birthWeekdayNumber}
                </Text>
                <View style={styles.grid}>
                  {[0, 1].map((row) => (
                    <View key={row} style={styles.gridRow}>
                      {[0, 1, 2].map((column) => {
                        const house = chart.mahabote.houses[row * 3 + column];
                        if (!house) return null;
                        return (
                          <View
                            key={house.id}
                            style={[styles.cell, house.highlighted && styles.cellOn]}
                          >
                            <Text style={[styles.cellName, house.highlighted && styles.cellNameOn]}>
                              {house.name}
                            </Text>
                            <Text style={[styles.cellNumber, house.highlighted && styles.cellNumberOn]}>
                              {house.weekdayNumber}
                            </Text>
                            <Text style={[styles.cellMeaning, house.highlighted && styles.cellMeaningOn]}>
                              {house.meaning}
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  ))}
                  <View style={styles.gridRow}>
                    {chart.mahabote.houses[6] ? (
                      <View
                        style={[
                          styles.cell,
                          chart.mahabote.houses[6].highlighted && styles.cellOn,
                        ]}
                      >
                        <Text
                          style={[
                            styles.cellName,
                            chart.mahabote.houses[6].highlighted && styles.cellNameOn,
                          ]}
                        >
                          {chart.mahabote.houses[6].name}
                        </Text>
                        <Text
                          style={[
                            styles.cellNumber,
                            chart.mahabote.houses[6].highlighted && styles.cellNumberOn,
                          ]}
                        >
                          {chart.mahabote.houses[6].weekdayNumber}
                        </Text>
                        <Text
                          style={[
                            styles.cellMeaning,
                            chart.mahabote.houses[6].highlighted && styles.cellMeaningOn,
                          ]}
                        >
                          {chart.mahabote.houses[6].meaning}
                        </Text>
                      </View>
                    ) : null}
                    <View style={styles.summaryBox}>
                      <Text style={styles.summaryTitle}>
                        {chart.mahabote.birthWeekdayName}ဖွား · {chart.mahabote.ownerHouse}အိမ်
                      </Text>
                      <Text style={styles.summaryMeaning}>
                        {chart.mahabote.houses.find((house) => house.highlighted)?.meaning ?? ""}
                      </Text>
                    </View>
                  </View>
                </View>
              </>
            ) : (
              <Text style={styles.body}>{chart.summary.mahaboteSummary}</Text>
            )}
          </AstroSectionCard>
        </View>
      ) : null}

      {tab === "notes" ? (
        <AstroSectionCard title={copy.chartTabNotes}>
          {readOnlyNotes ? (
            <Text style={styles.body}>{notes || "—"}</Text>
          ) : (
            <TextInput
              value={notes}
              onChangeText={onNotesChange}
              multiline
              placeholder={copy.chartNotesPlaceholder}
              placeholderTextColor={colors.muted}
              style={styles.notes}
            />
          )}
        </AstroSectionCard>
      ) : null}
    </View>
  );
}

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeLabel}>{label}</Text>
      <Text style={styles.badgeValue}>{value}</Text>
    </View>
  );
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

const styles = StyleSheet.create({
  stack: { gap: 10 },
  name: { fontSize: 20, fontWeight: "800", color: colors.navy },
  body: { fontSize: 14, lineHeight: 20, color: colors.ink },
  meta: { fontSize: 12, lineHeight: 17, color: colors.muted },
  badges: { gap: 6 },
  badge: {
    backgroundColor: "#EEF1F6",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 2,
  },
  badgeLabel: { fontSize: 11, fontWeight: "700", color: colors.muted },
  badgeValue: { fontSize: 14, fontWeight: "700", color: colors.navy },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  btn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
  },
  btnPrimary: { backgroundColor: colors.navy },
  btnText: { fontWeight: "700", color: colors.navy },
  btnPrimaryText: { color: colors.gold },
  saved: { color: colors.navy, fontWeight: "700" },
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#EEF1F6",
  },
  chipOn: { backgroundColor: colors.navy },
  chipText: { fontSize: 12, fontWeight: "700", color: colors.muted },
  chipTextOn: { color: colors.gold },
  planet: { gap: 2, paddingVertical: 4 },
  planetTitle: { fontSize: 14, fontWeight: "700", color: colors.navy },
  mahaboteBlock: { paddingTop: 12, paddingBottom: 8 },
  grid: { gap: 6 },
  gridRow: { flexDirection: "row", gap: 6 },
  cell: {
    flex: 1,
    minHeight: 78,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 6,
    backgroundColor: "#FBFCFF",
    gap: 2,
  },
  cellOn: {
    backgroundColor: colors.navy,
    borderColor: colors.gold,
  },
  summaryBox: {
    flex: 2,
    minHeight: 78,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#F7F4EE",
    justifyContent: "center",
    gap: 4,
  },
  summaryTitle: { fontSize: 13, fontWeight: "800", color: colors.navy },
  summaryMeaning: { fontSize: 12, lineHeight: 16, color: colors.muted },
  cellName: { fontSize: 13, fontWeight: "800", color: colors.navy },
  cellNameOn: { color: colors.gold },
  cellNumber: { fontSize: 18, fontWeight: "800", color: colors.ink },
  cellNumberOn: { color: "#FFFFFF" },
  cellMeaning: { fontSize: 11, lineHeight: 15, color: colors.muted },
  cellMeaningOn: { color: colors.goldSoft },
  notes: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    textAlignVertical: "top",
    color: colors.ink,
    backgroundColor: "#FBFCFF",
  },
});
