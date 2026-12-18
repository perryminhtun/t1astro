import { Redirect } from "expo-router";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { getSuspendedNotice } from "@/services/astrologerService";
import { colors } from "@/theme/colors";

export default function AstrologerSuspendedScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const notice = getSuspendedNotice();

  if (session?.user.astrologerStatus !== "suspended") {
    return <Redirect href="/astrologer" />;
  }

  return (
    <AstroScreenChrome title={a.suspendedTitle} subtitle={a.suspendedBody}>
      <View style={styles.stack}>
        <AstroSectionCard title={a.supportContact}>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(`mailto:${notice.supportEmail}`)}
          >
            <Text style={styles.link}>{notice.supportEmail}</Text>
          </Pressable>
        </AstroSectionCard>
        <AstroSectionCard title={a.adminContact}>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(`mailto:${notice.adminContact}`)}
          >
            <Text style={styles.link}>{notice.adminContact}</Text>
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
  link: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.navy,
    textDecorationLine: "underline",
  },
});
