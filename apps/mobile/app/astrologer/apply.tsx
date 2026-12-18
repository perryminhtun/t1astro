import { Redirect } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { colors } from "@/theme/colors";

/** rejected / none → apply placeholder. */
export default function AstrologerApplyScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const status = session?.user.astrologerStatus ?? "none";

  if (status === "approved" || status === "pending" || status === "suspended") {
    return <Redirect href="/astrologer" />;
  }

  return (
    <AstroScreenChrome title={a.applyTitle} subtitle={a.applySubtitle}>
      <View style={styles.stack}>
        <AstroSectionCard title={status === "rejected" ? "rejected" : "none"}>
          <Text style={styles.body}>{a.applySubtitle}</Text>
          <Pressable
            accessibilityRole="button"
            style={styles.cta}
            onPress={() => {
              /* Application form lands later — navigation hook only. */
            }}
          >
            <Text style={styles.ctaText}>{a.applyCta}</Text>
          </Pressable>
        </AstroSectionCard>
      </View>
    </AstroScreenChrome>
  );
}

const styles = StyleSheet.create({
  stack: {
    padding: 16,
    gap: 12,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  cta: {
    alignSelf: "flex-start",
    marginTop: 8,
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  ctaText: {
    color: colors.gold,
    fontWeight: "800",
  },
});
