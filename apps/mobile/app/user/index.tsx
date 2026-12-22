import { router, type Href } from "expo-router";
import { useMemo, useState } from "react";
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
import { realDisplayName } from "@/auth/displayName";
import {
  calculatePhase1Stub,
  checkDob,
  type Phase1CalcResult,
} from "@/calc/phase1Stub";
import { loadCalculatorReading, localFallbackReading } from "@/calc/reading";
import {
  Phase2BottomNav,
  usePhase2BottomNavInset,
} from "@/components/Phase2BottomNav";
import { useLocale } from "@/i18n/LocaleContext";
import { useSubscriptionCopy } from "@/i18n/subscriptionStrings";
import {
  localeSwitchLabel,
  UI_LOCALES,
  weekdayName,
  type UiLocale,
} from "@/i18n/strings";
import { colors } from "@/theme/colors";

/**
 * UserCalculatorHomeScreen (D52) — Phase 1 Quick Calculator & Reading.
 * First screen after login for role===user (not a placeholder menu hub).
 * Step1 name+DOB live here; birth time/city optional collapsed.
 */
export default function UserCalculatorHomeScreen() {
  const insets = useSafeAreaInsets();
  const tabInset = usePhase2BottomNavInset();
  const { session, updateProfile } = useAuth();
  const { locale, setLocale, t } = useLocale();
  const pay = useSubscriptionCopy(locale);
  const user = session?.user;

  const [name, setName] = useState(realDisplayName(user?.displayName));
  const [day, setDay] = useState(
    user?.dobDay != null ? String(user.dobDay).padStart(2, "0") : "",
  );
  const [month, setMonth] = useState(
    user?.dobMonth != null ? String(user.dobMonth).padStart(2, "0") : "",
  );
  const [year, setYear] = useState(
    user?.dobYear != null ? String(user.dobYear) : "",
  );
  const [birthTime, setBirthTime] = useState(user?.birthTime ?? "");
  const [birthCity, setBirthCity] = useState(user?.birthCity ?? "");
  const [birthOpen, setBirthOpen] = useState(
    Boolean(user?.birthTime || user?.birthCity),
  );
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Phase1CalcResult | null>(null);
  const [readingText, setReadingText] = useState<string | null>(null);
  const [sharedFlash, setSharedFlash] = useState(false);

  const greetingName =
    realDisplayName(name) || realDisplayName(user?.displayName);

  const dobParts = useMemo(
    () => ({
      day: Number.parseInt(day, 10),
      month: Number.parseInt(month, 10),
      year: Number.parseInt(year, 10),
    }),
    [day, month, year],
  );

  async function onCalculate() {
    setSharedFlash(false);
    setReadingText(null);
    if (!name.trim()) {
      setError(t.validationName);
      setResult(null);
      return;
    }
    const dobCheck = checkDob(dobParts);
    if (!dobCheck.ok) {
      setError(
        dobCheck.reason === "impossible"
          ? t.validationDobImpossible
          : dobCheck.reason === "future"
            ? t.validationDobFuture
            : t.validationDob,
      );
      setResult(null);
      return;
    }
    const calc = calculatePhase1Stub(dobCheck.dob, locale as UiLocale);
    if (!calc) {
      setError(t.validationDob);
      setResult(null);
      return;
    }
    setError(null);
    updateProfile({
      displayName: name.trim(),
      dobDay: dobParts.day,
      dobMonth: dobParts.month,
      dobYear: dobParts.year,
      birthTime: birthTime.trim() || null,
      birthCity: birthCity.trim() || null,
      onboardingComplete: true,
    });
    setResult(calc);
    setReadingText(
      localFallbackReading({
        lang: locale as UiLocale,
        dayOfWeek: calc.weekdayIndex,
        name: name.trim(),
        luckyColor: calc.luckyColorName,
        luckyNumber: calc.luckyNumber,
      }).text,
    );
    const reading = await loadCalculatorReading({
      lang: locale as UiLocale,
      dayOfWeek: calc.weekdayIndex,
      age: calc.age,
      periodKey: calc.periodKey,
      name: name.trim(),
      luckyColor: calc.luckyColorName,
      luckyNumber: calc.luckyNumber,
      birthDay: dobCheck.dob.day,
      birthMonth: dobCheck.dob.month,
      birthYear: dobCheck.dob.year,
    });
    setReadingText(reading.text);
  }

  function onShareStub() {
    setSharedFlash(true);
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Text style={styles.logo}>T1 Astro</Text>
        <View style={styles.topRight}>
          <View style={styles.langRow}>
            {UI_LOCALES.map((code) => (
              <Pressable
                key={code}
                accessibilityRole="button"
                onPress={() => setLocale(code)}
                style={[
                  styles.langBtn,
                  locale === code && styles.langBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.langText,
                    locale === code && styles.langTextActive,
                  ]}
                >
                  {localeSwitchLabel(code)}
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/user/profile" as Href)}
            style={styles.profileBtn}
          >
            <Text style={styles.profileIcon}>◎</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: tabInset }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.greeting}>{t.greeting(greetingName)}</Text>

        <Text style={styles.label}>{t.nameLabel}</Text>
        <TextInput
          onChangeText={setName}
          placeholder={t.namePlaceholder}
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={name}
        />

        <Text style={styles.label}>{t.dobLabel}</Text>
        <View style={styles.dobRow}>
          <TextInput
            keyboardType="number-pad"
            maxLength={2}
            onChangeText={setDay}
            placeholder={t.day}
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.dobBox]}
            value={day}
          />
          <TextInput
            keyboardType="number-pad"
            maxLength={2}
            onChangeText={setMonth}
            placeholder={t.month}
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.dobBox]}
            value={month}
          />
          <TextInput
            keyboardType="number-pad"
            maxLength={4}
            onChangeText={setYear}
            placeholder={t.year}
            placeholderTextColor={colors.muted}
            style={[styles.input, styles.dobYear]}
            value={year}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => setBirthOpen((v) => !v)}
          style={styles.expand}
        >
          <Text style={styles.expandText}>
            {birthOpen ? "▾ " : "▸ "}
            {t.expandBirth}
          </Text>
        </Pressable>
        {birthOpen ? (
          <View style={styles.expandBody}>
            <Text style={styles.label}>{t.birthTime}</Text>
            <TextInput
              onChangeText={setBirthTime}
              placeholder="HH:MM"
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={birthTime}
            />
            <Text style={styles.label}>{t.birthCity}</Text>
            <TextInput
              onChangeText={setBirthCity}
              placeholder={t.birthCity}
              placeholderTextColor={colors.muted}
              style={styles.input}
              value={birthCity}
            />
          </View>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          accessibilityRole="button"
          onPress={onCalculate}
          style={styles.cta}
        >
          <Text style={styles.ctaText}>{t.calculate}</Text>
        </Pressable>

        {result ? (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>{t.resultTitle}</Text>
            <ResultRow label={t.age} value={String(result.age)} />
            <ResultRow
              label={t.weekday}
              value={weekdayName(locale as UiLocale, result.weekdayIndex)}
            />
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>{t.luckyColor}</Text>
              <View style={styles.colorRow}>
                <View
                  style={[
                    styles.swatch,
                    { backgroundColor: result.luckyColorHex },
                  ]}
                />
                <Text style={styles.resultValue}>
                  {result.luckyColorAlt
                    ? `${result.luckyColorName} / ${result.luckyColorAlt}`
                    : result.luckyColorName}
                </Text>
              </View>
            </View>
            <ResultRow
              label={t.luckyNumber}
              value={String(result.luckyNumber)}
            />
            {result.signOffRequired ? (
              <Text style={styles.rulesNote}>{t.rulesPending}</Text>
            ) : null}
            <Text style={styles.readingLabel}>{t.reading}</Text>
            <Text style={styles.readingBody}>
              {readingText ?? ""}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onShareStub}
              style={styles.shareBtn}
            >
              <Text style={styles.shareText}>{t.shareCard}</Text>
            </Pressable>
            {sharedFlash ? (
              <Text style={styles.shareFlash}>
                {locale === "my"
                  ? "ကတ် မျှဝေရန် အဆင်သင့်"
                  : locale === "zh"
                    ? "卡片已就绪"
                    : "Card ready to share"}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/user/subscription" as Href)}
              style={styles.upgradeCta}
            >
              <Text style={styles.upgradeCtaText}>{pay.resultUpgradeCta}</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/user/marketplace" as Href)}
          style={styles.phase2Btn}
        >
          <Text style={styles.phase2}>{t.phase2Hook}</Text>
        </Pressable>
      </ScrollView>
      <Phase2BottomNav />
    </View>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={styles.resultValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
    overflow: "hidden",
    position: "relative",
  },
  scroll: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.navy,
  },
  logo: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.gold,
    letterSpacing: 0.4,
  },
  topRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  langRow: {
    flexDirection: "row",
    gap: 4,
  },
  langBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(200,157,76,0.35)",
  },
  langBtnActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  langText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.goldSoft,
    textTransform: "uppercase",
  },
  langTextActive: {
    color: colors.navyDeep,
  },
  profileBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.gold,
  },
  profileIcon: {
    color: colors.gold,
    fontSize: 16,
    fontWeight: "700",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 8,
  },
  greeting: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.navy,
    marginBottom: 8,
  },
  label: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: colors.surface,
    color: colors.ink,
  },
  dobRow: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  dobBox: {
    width: 64,
    flexShrink: 0,
    textAlign: "center",
  },
  dobYear: {
    flex: 1,
    minWidth: 88,
    textAlign: "center",
  },
  expand: {
    marginTop: 10,
    paddingVertical: 8,
  },
  expandText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.navy,
  },
  expandBody: {
    gap: 6,
    marginBottom: 4,
  },
  error: {
    color: "#9B1C1C",
    fontSize: 13,
    marginTop: 4,
  },
  cta: {
    marginTop: 14,
    backgroundColor: colors.navy,
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  ctaText: {
    textAlign: "center",
    color: colors.gold,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  resultCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.navy,
    marginBottom: 4,
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  resultLabel: {
    fontSize: 13,
    color: colors.muted,
    fontWeight: "600",
  },
  resultValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  readingLabel: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "700",
    color: colors.muted,
  },
  readingBody: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  rulesNote: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
  },
  shareBtn: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: colors.gold,
  },
  shareText: {
    color: colors.navyDeep,
    fontWeight: "800",
    fontSize: 14,
  },
  shareFlash: {
    fontSize: 12,
    color: colors.success,
  },
  upgradeCta: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.navy,
  },
  upgradeCtaText: {
    color: colors.gold,
    fontWeight: "700",
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
  phase2Btn: {
    marginTop: 20,
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
  phase2: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: colors.navy,
  },
});
