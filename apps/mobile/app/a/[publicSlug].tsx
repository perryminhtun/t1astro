import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { recordPublicProfileVisit } from "@/astrologer/profileVisit";
import { useAuth } from "@/auth/AuthContext";
import { useLocale } from "@/i18n/LocaleContext";
import { localeSwitchLabel, UI_LOCALES } from "@/i18n/strings";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { formatMmk } from "@/marketplace/formatMmk";
import { homeHrefForRole } from "@/navigation/roleHome";
import { getPublicAstrologerBySlug } from "@/services/publicAstrologerService";
import { colors } from "@/theme/colors";

/**
 * Public astrologer profile for QR / share links:
 * /a/{public_slug}?src=qr
 * Unauthenticated visitors can view an approved profile.
 */
export default function PublicAstrologerProfileScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const { locale, setLocale, t } = useLocale();
  const a = useAstrologerCopy(locale);
  const params = useLocalSearchParams<{ publicSlug?: string; src?: string }>();
  const slug = Array.isArray(params.publicSlug)
    ? params.publicSlug[0]
    : params.publicSlug ?? "";
  const src = Array.isArray(params.src) ? params.src[0] : params.src;

  const profile = useMemo(
    () => (slug ? getPublicAstrologerBySlug(slug) : null),
    [slug],
  );

  useEffect(() => {
    if (!slug) return;
    recordPublicProfileVisit(slug, src);
  }, [slug, src]);

  const homeHref = session
    ? homeHrefForRole(session.primaryRole, {
        onboardingComplete: session.user.onboardingComplete,
        astrologerStatus: session.user.astrologerStatus,
      })
    : "/login";

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Image
            accessibilityLabel="T1 Astro"
            source={require("../../assets/t1-astro-logo.png")}
            style={styles.logo}
          />
          <Text style={styles.brand}>T1 ASTRO</Text>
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

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>{a.publicProfileTitle}</Text>
        {src === "qr" && profile ? (
          <Text testID="opened-from-qr" style={styles.fromQr}>
            {a.openedFromQr}
          </Text>
        ) : null}

        {!profile ? (
          <Text testID="public-profile-missing" style={styles.missing}>
            {a.publicProfileMissing}
          </Text>
        ) : (
          <View testID="public-astrologer-profile" style={styles.card}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{profile.displayName}</Text>
              {profile.verified ? (
                <View style={styles.verified}>
                  <Text style={styles.verifiedText}>✓ {t.badgeVerified}</Text>
                </View>
              ) : null}
            </View>
            {profile.cityRegion ? (
              <Text style={styles.meta}>{profile.cityRegion}</Text>
            ) : null}
            {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
            <Text style={styles.meta}>
              {t.specialties}: {profile.specialties.join(", ")}
            </Text>
            <Text style={styles.meta}>
              {t.languages}: {profile.languages.join(", ")}
            </Text>
            <Text style={styles.meta}>
              {t.experience}: {t.yearsExperience(profile.experienceYears)}
            </Text>
            <Text style={styles.meta}>
              {profile.rating.toFixed(1)} · {profile.reviewCount}+
            </Text>
            <Text style={styles.price}>
              {formatMmk(profile.sessionPriceMmk, locale)} MMK {t.perSession}
            </Text>
            <Text style={styles.available}>{a.availableOnT1Astro}</Text>
          </View>
        )}

        <Link href={homeHref} asChild>
          <Pressable accessibilityRole="button" style={styles.backBtn}>
            <Text style={styles.backText}>{a.backToApp}</Text>
          </Pressable>
        </Link>
      </ScrollView>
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
  scroll: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.navy,
  },
  fromQr: {
    alignSelf: "flex-start",
    backgroundColor: colors.navy,
    color: colors.gold,
    fontWeight: "800",
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
  },
  missing: {
    fontSize: 16,
    color: colors.muted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 8,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.navy,
  },
  verified: {
    backgroundColor: colors.verified,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifiedText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 11,
  },
  meta: {
    fontSize: 14,
    color: colors.muted,
  },
  bio: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  price: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "800",
    color: colors.navy,
  },
  available: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.gold,
  },
  backBtn: {
    alignSelf: "flex-start",
    backgroundColor: colors.navy,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backText: {
    color: colors.gold,
    fontWeight: "800",
  },
});
