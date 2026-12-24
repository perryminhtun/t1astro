import { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { checkDob } from "@/calc/phase1Stub";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import { ChartResultView } from "@/components/astrologer/ChartResultView";
import {
  findMyanmarPlace,
  searchMyanmarPlaces,
  type MyanmarPlace,
} from "@/data/myanmarPlaces";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import type { UiLocale } from "@/i18n/strings";
import { saveAstrologerChartClientApi } from "@/services/astrologerDashboardApi";
import { colors } from "@/theme/colors";
import {
  calculateAstroChart,
  type AstroChartResult,
} from "@/utils/astroChartCalculator";

type Props = {
  userId: string;
  locale: UiLocale;
  onSaved: () => Promise<void> | void;
};

export function ChartCalculatorTab({ userId, locale, onSaved }: Props) {
  const a = useAstrologerCopy(locale);
  const [name, setName] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [place, setPlace] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [timezone, setTimezone] = useState("Asia/Yangon");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AstroChartResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);

  const suggestions = useMemo(() => searchMyanmarPlaces(place), [place]);

  function applyPlace(next: MyanmarPlace) {
    setPlace(locale === "my" ? next.nameMy : next.nameEn);
    setLatitude(String(next.latitude));
    setLongitude(String(next.longitude));
  }

  function onPlaceChange(value: string) {
    setPlace(value);
    const match = findMyanmarPlace(value);
    if (match) {
      setLatitude(String(match.latitude));
      setLongitude(String(match.longitude));
    }
  }

  function parseCoords(): { latitude: number; longitude: number } | null {
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { latitude: lat, longitude: lng };
  }

  function onCalculate() {
    setSavedFlash(false);
    if (!name.trim()) {
      setError(a.chartName);
      setResult(null);
      return;
    }
    const dob = {
      day: Number.parseInt(day, 10),
      month: Number.parseInt(month, 10),
      year: Number.parseInt(year, 10),
    };
    const check = checkDob(dob);
    if (!check.ok) {
      setError(a.chartBirthDate);
      setResult(null);
      return;
    }
    if (!birthTime.trim()) {
      setError(a.chartNeedTime);
      setResult(null);
      return;
    }
    if (!place.trim()) {
      setError(a.chartNeedPlace);
      setResult(null);
      return;
    }
    const coords = parseCoords();
    if (!coords) {
      setError(a.chartNeedCoords);
      setResult(null);
      return;
    }
    try {
      const chart = calculateAstroChart({
        name: name.trim(),
        day: check.dob.day,
        month: check.dob.month,
        year: check.dob.year,
        time: birthTime.trim(),
        placeName: place.trim(),
        lat: coords.latitude,
        lon: coords.longitude,
        timezone: timezone.trim() || "Asia/Yangon",
        lang: locale,
      });
      setError(null);
      setResult(chart);
    } catch {
      setError(a.chartNeedTime);
      setResult(null);
    }
  }

  async function onSave() {
    if (!result) {
      onCalculate();
      return;
    }
    const coords = parseCoords();
    if (!coords) {
      setError(a.chartNeedCoords);
      return;
    }
    setSaving(true);
    try {
      const saved = await saveAstrologerChartClientApi(userId, {
        id: savedId ?? undefined,
        displayName: result.input.name,
        birthDay: result.input.day,
        birthMonth: result.input.month,
        birthYear: result.input.year,
        birthTime: result.input.time,
        birthPlace: result.input.placeName,
        latitude: coords.latitude,
        longitude: coords.longitude,
        lang: locale,
        timezone: result.input.timezone,
        notes: notes.trim() || null,
        chart: result,
      });
      setSavedId(saved.client.id);
      setSavedFlash(true);
      await onSaved();
    } catch {
      setError(a.chartSaveFailed);
    } finally {
      setSaving(false);
    }
  }

  if (result) {
    return (
      <ChartResultView
        chart={result}
        notes={notes}
        copy={a}
        saved={savedFlash}
        saving={saving}
        onNotesChange={setNotes}
        onSave={() => void onSave()}
        onRecalculate={() => {
          setSavedFlash(false);
          setResult(null);
        }}
      />
    );
  }

  return (
    <View style={styles.stack}>
      <Text style={styles.head}>{a.chartTitle}</Text>
      <Text style={styles.hint}>{a.chartPlaceHint}</Text>
      <Field label={a.chartName} value={name} onChange={setName} />
      <Text style={styles.label}>{a.chartBirthDate}</Text>
      <View style={styles.dobRow}>
        <TextInput
          accessibilityLabel="DD"
          value={day}
          onChangeText={setDay}
          keyboardType="number-pad"
          placeholder="DD"
          placeholderTextColor={colors.muted}
          style={[styles.input, styles.dob]}
        />
        <TextInput
          accessibilityLabel="MM"
          value={month}
          onChangeText={setMonth}
          keyboardType="number-pad"
          placeholder="MM"
          placeholderTextColor={colors.muted}
          style={[styles.input, styles.dob]}
        />
        <TextInput
          accessibilityLabel="YYYY"
          value={year}
          onChangeText={setYear}
          keyboardType="number-pad"
          placeholder="YYYY"
          placeholderTextColor={colors.muted}
          style={[styles.input, styles.dobYear]}
        />
      </View>
      <Field label={a.chartBirthTime} value={birthTime} onChange={setBirthTime} />
      <Field label={a.chartTimezone} value={timezone} onChange={setTimezone} />
      <Field label={a.chartBirthPlace} value={place} onChange={onPlaceChange} />
      {suggestions.length > 0 && !findMyanmarPlace(place) ? (
        <View style={styles.suggest}>
          {suggestions.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => applyPlace(item)}
              style={styles.suggestRow}
            >
              <Text style={styles.suggestText}>
                {item.nameMy} · {item.nameEn}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Field
        label={a.chartLatitude}
        value={latitude}
        onChange={setLatitude}
        keyboardType="decimal-pad"
      />
      <Field
        label={a.chartLongitude}
        value={longitude}
        onChange={setLongitude}
        keyboardType="decimal-pad"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable onPress={onCalculate} style={[styles.btn, styles.btnPrimary]}>
        <Text style={[styles.btnText, styles.btnPrimaryText]}>{a.chartCalculate}</Text>
      </Pressable>
    </View>
  );
}

function Field({
  label,
  value,
  onChange,
  keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboardType?: "decimal-pad";
}) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        style={styles.input}
        placeholderTextColor={colors.muted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 10 },
  head: { fontSize: 16, fontWeight: "800", color: colors.navy },
  hint: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    color: colors.ink,
    backgroundColor: "#FBFCFF",
  },
  dobRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  dob: { flexGrow: 1, flexBasis: 72, minWidth: 72 },
  dobYear: { flexGrow: 1.4, flexBasis: 96, minWidth: 96 },
  suggest: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  suggestRow: { paddingHorizontal: 10, paddingVertical: 8 },
  suggestText: { color: colors.navy, fontWeight: "600" },
  error: { color: "#9B1C1C", fontWeight: "700" },
  btn: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
  },
  btnPrimary: { backgroundColor: colors.navy },
  btnText: { fontWeight: "700", color: colors.navy },
  btnPrimaryText: { color: colors.gold },
});
