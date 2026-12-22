import { useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AstrologerCard } from "@/components/AstrologerCard";
import { CategoryChips } from "@/components/CategoryChips";
import {
  Phase2BottomNav,
  usePhase2BottomNavInset,
} from "@/components/Phase2BottomNav";
import { useAuth } from "@/auth/AuthContext";
import { realDisplayName } from "@/auth/displayName";
import { useLocale } from "@/i18n/LocaleContext";
import { localeSwitchLabel, UI_LOCALES } from "@/i18n/strings";
import {
  filterAstrologers,
  listMarketplaceAstrologers,
} from "@/marketplace/fixtures";
import type { MarketplaceCategory } from "@/marketplace/types";
import { colors } from "@/theme/colors";

/**
 * Phase 2 Astrologer Marketplace Directory.
 * Layout concepts from inspiration (chips, card list, verified, bottom nav);
 * visual system + copy + MMK pricing are T1 Astro only.
 * Directory = status approved AND registration_expires_at > now (mock filter).
 */
export default function MarketplaceDirectoryScreen() {
  const insets = useSafeAreaInsets();
  const tabInset = usePhase2BottomNavInset();
  const { session } = useAuth();
  const { locale, setLocale, t } = useLocale();
  const [category, setCategory] = useState<MarketplaceCategory>("all");
  const [toast, setToast] = useState<string | null>(null);

  const data = useMemo(() => {
    const listed = listMarketplaceAstrologers();
    return filterAstrologers(listed, category);
  }, [category]);

  const greetingName = realDisplayName(session?.user.displayName);

  function flash(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 1800);
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Image
            accessibilityLabel="T1 Astro"
            source={require("../../assets/t1-astro-logo.png")}
            style={styles.logoImg}
          />
          <Text style={styles.logoWord}>T1 ASTRO</Text>
        </View>
        <View style={styles.langRow}>
          {UI_LOCALES.map((code) => (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityLabel={`locale-${code}`}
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
      </View>

      <View style={styles.headerBlock}>
        <Text style={styles.hi}>
          {t.greeting(greetingName).replace(/…$/, "")}
        </Text>
        <Text style={styles.title}>{t.marketplaceTitle}</Text>
        <Text style={styles.subtitle}>{t.marketplaceSubtitle}</Text>
      </View>

      <View style={styles.chipsSlot}>
        <CategoryChips selected={category} onSelect={setCategory} />
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        style={styles.listFlex}
        contentContainerStyle={[styles.list, { paddingBottom: tabInset }]}
        ListEmptyComponent={
          <Text style={styles.empty}>{t.emptyDirectory}</Text>
        }
        renderItem={({ item }) => (
          <AstrologerCard
            astrologer={item}
            onChat={() => flash(t.chatStub)}
            onBook={() => flash(t.bookStub)}
          />
        )}
      />

      {toast ? (
        <View style={[styles.toast, { bottom: tabInset }]}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}

      <Phase2BottomNav />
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
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.navy,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(200,157,76,0.35)",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  logoImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  logoWord: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.gold,
    letterSpacing: 1.2,
  },
  hi: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  langRow: {
    flexDirection: "row",
    gap: 4,
    flexShrink: 0,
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
  headerBlock: {
    flexGrow: 0,
    flexShrink: 0,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
    gap: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.navy,
  },
  subtitle: {
    fontSize: 13,
    color: colors.muted,
    lineHeight: 18,
  },
  chipsSlot: {
    flexGrow: 0,
    flexShrink: 0,
    zIndex: 2,
    backgroundColor: colors.canvas,
    paddingBottom: 4,
  },
  listFlex: {
    flex: 1,
  },
  list: {
    paddingTop: 8,
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    color: colors.muted,
    fontSize: 14,
  },
  toast: {
    position: "absolute",
    left: 24,
    right: 24,
    backgroundColor: colors.navy,
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  toastText: {
    color: colors.goldSoft,
    textAlign: "center",
    fontWeight: "600",
    fontSize: 13,
  },
});
