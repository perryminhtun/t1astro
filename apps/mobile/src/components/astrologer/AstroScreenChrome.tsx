import type { ReactNode } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/auth/AuthContext";
import { useLocale } from "@/i18n/LocaleContext";
import { localeSwitchLabel, UI_LOCALES } from "@/i18n/strings";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { colors } from "@/theme/colors";

type Props = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  showLogout?: boolean;
};

export function AstroScreenChrome({
  title,
  subtitle,
  children,
  showLogout = true,
}: Props) {
  const insets = useSafeAreaInsets();
  const { logout } = useAuth();
  const { locale, setLocale } = useLocale();
  const a = useAstrologerCopy(locale);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Image
            accessibilityLabel="T1 Astro"
            source={require("../../../assets/t1-astro-logo.png")}
            style={styles.logo}
          />
          <Text style={styles.brand}>{a.astroBrand}</Text>
        </View>
        <View style={styles.langRow}>
          {UI_LOCALES.map((code) => (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityLabel={`locale-${code}`}
              onPress={() => setLocale(code)}
              style={[styles.langBtn, locale === code && styles.langBtnActive]}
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
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <View style={styles.body}>{children}</View>

      {showLogout ? (
        <Pressable
          accessibilityRole="button"
          onPress={logout}
          style={[
            styles.logout,
            {
              marginBottom: Math.max(insets.bottom, 12),
              marginTop: 8,
            },
          ]}
        >
          <Text style={styles.logoutText}>{a.logout}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    width: 28,
    height: 28,
    borderRadius: 6,
  },
  brand: {
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1.1,
    color: colors.navy,
    textTransform: "uppercase",
  },
  langRow: {
    flexDirection: "row",
    gap: 4,
  },
  langBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  langBtnActive: {
    backgroundColor: colors.navy,
  },
  langText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.muted,
  },
  langTextActive: {
    color: colors.gold,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.navy,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  body: {
    flex: 1,
  },
  logout: {
    marginHorizontal: 16,
    marginTop: 4,
    alignSelf: "flex-start",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.navy,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
});
