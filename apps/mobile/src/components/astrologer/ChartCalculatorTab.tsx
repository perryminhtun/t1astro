import { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  calculatePhase1Stub,
  checkDob,
} from "@/calc/phase1Stub";
import { localFallbackReading } from "@/calc/reading";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import {
  findMyanmarPlace,
  searchMyanmarPlaces,
  type MyanmarPlace,
} from "@/data/myanmarPlaces";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import type { UiLocale } from "@/i18n/strings";
import { saveAstrologerChartClientApi } from "@/services/astrologerDashboardApi";
import { colors } from "@/theme/colors";

type Result = {
  weekdayName: string;
  age: number;
  luckyColorName: string;
  luckyNumber: number;
  readingText: string;
};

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
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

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
    if (!place.trim()) {
      setError(a.chartNeedPlace);
      setResult(null);
      return;
    }
    if (!parseCoords()) {
      setError(a.chartNeedCoords);
      setResult(null);
      return;
    }
    const calc = calculatePhase1Stub(check.dob, locale);
    if (!calc) {
      setError(a.chartBirthDate);
      setResult(null);
      return;
    }
    const reading = localFallbackReading({
      lang: locale,
      dayOfWeek: calc.weekdayIndex,
      name: name.trim(),
      luckyColor: calc.luckyColorName,
      luckyNumber: calc.luckyNumber,
    });
    setError(null);
    setResult({
      weekdayName: calc.weekdayName,
      age: calc.age,
      luckyColorName: calc.luckyColorName,
      luckyNumber: calc.luckyNumber,
      readingText: reading.text,
    });
  }

  async function onSave() {
    if (!result) onCalculate();
    const coords = parseCoords();
    const dob = {
      day: Number.parseInt(day, 10),
      month: Number.parseInt(month, 10),
      year: Number.parseInt(year, 10),
    };
    if (!name.trim() || !checkDob(dob).ok || !place.trim() || !coords) {
      onCalculate();
      return;
    }
    setSaving(true);
    try {
      await saveAstrologerChartClientApi(userId, {
        displayName: name.trim(),
        birthDay: dob.day,
        birthMonth: dob.month,
        birthYear: dob.year,
        birthTime: birthTime.trim() || null,
        birthPlace: place.trim(),
        latitude: coords.latitude,
        longitude: coords.longitude,
        lang: locale,
      });
      setSavedFlash(true);
      await onSaved();
    } catch {
      setError(a.chartSaveFailed);
    } finally {
      setSaving(false);
    }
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
      <View style={styles.actions}>
        <Pressable onPress={onCalculate} style={styles.btn}>
          <Text style={styles.btnText}>{a.chartCalculate}</Text>
        </Pressable>
        <Pressable
          disabled={saving}
          onPress={() => void onSave()}
          style={[styles.btn, styles.btnPrimary]}
        >
          <Text style={[styles.btnText, styles.btnPrimaryText]}>{a.chartSave}</Text>
        </Pressable>
      </View>
      {savedFlash ? <Text style={styles.saved}>{a.chartSaved}</Text> : null}
      {result ? (
        <AstroSectionCard title={a.chartResultTitle}>
          <Text style={styles.body}>
            {a.mweNan}: {result.weekdayName}
          </Text>
          <Text style={styles.body}>
            {a.westernAge}: {result.age}
          </Text>
          <Text style={styles.body}>Lucky Color: {result.luckyColorName}</Text>
          <Text style={styles.body}>Lucky Number: {result.luckyNumber}</Text>
          <Text style={styles.body}>{result.readingText}</Text>
          <Text style={styles.hint}>
            {place} · {latitude}, {longitude}
            {birthTime ? ` · ${birthTime}` : ""}
          </Text>
        </AstroSectionCard>
      ) : null}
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
  body: { fontSize: 14, lineHeight: 20, color: colors.ink },
});
