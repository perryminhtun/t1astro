import { Link, type Href } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { LocaleSwitch } from "@/components/LocaleSwitch";
import { useLocale } from "@/i18n/LocaleContext";
import { useLoginCopy } from "@/i18n/loginStrings";
import { colors } from "@/theme/colors";

type Props = {
  kind: "terms" | "privacy";
};

export function LegalDocumentScreen({ kind }: Props) {
  const insets = useSafeAreaInsets();
  const { locale } = useLocale();
  const copy = useLoginCopy(locale);
  const title = kind === "terms" ? copy.termsTitle : copy.privacyTitle;
  const body = kind === "terms" ? copy.termsBody : copy.privacyBody;

  return (
    <View style={[styles.shell, { paddingTop: insets.top + 8 }]}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <Link href={"/login" as Href} asChild>
          <Pressable accessibilityRole="link" style={styles.backBtn}>
            <Text style={styles.backText}>{copy.backToSignIn}</Text>
          </Pressable>
        </Link>
        <LocaleSwitch />
      </View>
      <ScrollView contentContainerStyle={styles.root}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.body}>{body}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 12,
  },
  backBtn: {
    flexShrink: 1,
  },
  backText: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: "700",
  },
  root: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.navy,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
});
