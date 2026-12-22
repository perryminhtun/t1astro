import { Pressable, StyleSheet, Text, View } from "react-native";

import { useLocale } from "@/i18n/LocaleContext";
import { localeSwitchLabel, UI_LOCALES } from "@/i18n/strings";
import { colors } from "@/theme/colors";

type Props = {
  tone?: "onLight" | "onDark";
};

/** Same MY / EN / 中文 control other screens use. */
export function LocaleSwitch({ tone = "onLight" }: Props) {
  const { locale, setLocale } = useLocale();
  const onDark = tone === "onDark";

  return (
    <View style={styles.langRow}>
      {UI_LOCALES.map((code) => {
        const active = locale === code;
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityLabel={`locale-${code}`}
            onPress={() => setLocale(code)}
            style={[
              styles.langBtn,
              onDark ? styles.langBtnOnDark : styles.langBtnOnLight,
              active && (onDark ? styles.langBtnActiveOnDark : styles.langBtnActiveOnLight),
            ]}
          >
            <Text
              style={[
                styles.langText,
                onDark ? styles.langTextOnDark : styles.langTextOnLight,
                active && (onDark ? styles.langTextActiveOnDark : styles.langTextActiveOnLight),
              ]}
            >
              {localeSwitchLabel(code)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  langRow: {
    flexDirection: "row",
    gap: 4,
  },
  langBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  langBtnOnLight: {
    borderWidth: 1,
    borderColor: "rgba(24,40,89,0.18)",
  },
  langBtnOnDark: {
    borderWidth: 1,
    borderColor: "rgba(200,157,76,0.35)",
  },
  langBtnActiveOnLight: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  langBtnActiveOnDark: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  langText: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  langTextOnLight: {
    color: colors.muted,
  },
  langTextOnDark: {
    color: colors.goldSoft,
  },
  langTextActiveOnLight: {
    color: colors.gold,
  },
  langTextActiveOnDark: {
    color: colors.navyDeep,
  },
});
