import { Pressable, StyleSheet, Text, View } from "react-native";

import { formatSessionRate } from "@/marketplace/formatMmk";
import type { MarketplaceAstrologer } from "@/marketplace/types";
import { useLocale } from "@/i18n/LocaleContext";
import type { UiLocale } from "@/i18n/strings";
import { colors } from "@/theme/colors";

type Props = {
  astrologer: MarketplaceAstrologer;
  onChat?: () => void;
  onBook?: () => void;
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

/**
 * Directory card — layout inspired by marketplace reference (avatar + meta + CTAs),
 * restyled fully to T1 Astro (navy/gold, MMK session rate, Chat + Book).
 * Initials avatar only — no competing brand photos.
 */
export function AstrologerCard({ astrologer, onChat, onBook }: Props) {
  const { locale, t } = useLocale();

  const specialtyLabels = astrologer.specialties.map((s) => {
    switch (s) {
      case "love":
        return t.categoryLove;
      case "career":
        return t.categoryCareer;
      case "education":
        return t.categoryEducation;
      case "remedies":
        return t.categoryRemedies;
      case "health":
        return t.categoryHealth;
      case "family":
        return t.categoryFamily;
      default:
        return s;
    }
  });

  const languageLabels = astrologer.languages
    .map((code) => t.languageLabel(code))
    .join(", ");

  const price = formatSessionRate(
    astrologer.sessionPriceMmk,
    locale as UiLocale,
    t.perSession,
  );

  const cornerBadge = astrologer.badges.includes("featured")
    ? t.badgeFeatured
    : astrologer.badges.includes("boosted")
      ? t.badgeBoosted
      : null;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatarWrap}>
          {cornerBadge ? (
            <View style={styles.cornerRibbon}>
              <Text style={styles.cornerRibbonText}>{cornerBadge}</Text>
            </View>
          ) : null}
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(astrologer.name)}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {astrologer.name}
            </Text>
            {astrologer.verified ? (
              <View
                accessibilityLabel={t.badgeVerified}
                style={styles.verifiedDot}
              >
                <Text style={styles.verifiedCheck}>✓</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.meta} numberOfLines={1}>
            {t.specialties}: {specialtyLabels.join(", ")}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {t.languages}: {languageLabels}
          </Text>
          <Text style={styles.meta}>
            {t.experience}: {t.yearsExperience(astrologer.experienceYears)}
          </Text>

          <View style={styles.ratingRow}>
            <Text style={styles.stars}>★★★★★</Text>
            <Text style={styles.ratingNum}>{astrologer.rating.toFixed(1)}</Text>
            <Text style={styles.reviews}>
              · {astrologer.reviewCount}+
            </Text>
          </View>

          {astrologer.badges.includes("boosted") &&
          astrologer.badges.includes("featured") ? (
            <View style={styles.badgeRow}>
              <View style={[styles.pill, styles.boostedPill]}>
                <Text style={styles.boostedPillText}>{t.badgeBoosted}</Text>
              </View>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.price}>{price}</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onChat}
            style={[styles.btn, styles.chatBtn]}
          >
            <Text style={styles.chatText}>{t.ctaChat}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onBook}
            style={[styles.btn, styles.bookBtn]}
          >
            <Text style={styles.bookText}>{t.ctaBook}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  avatarWrap: {
    width: 72,
    height: 72,
    position: "relative",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: colors.gold,
    backgroundColor: colors.navy,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.gold,
    fontWeight: "800",
    fontSize: 20,
    letterSpacing: 0.5,
  },
  cornerRibbon: {
    position: "absolute",
    top: -2,
    left: -6,
    zIndex: 2,
    backgroundColor: colors.navy,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: colors.gold,
    maxWidth: 78,
  },
  cornerRibbonText: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: "800",
  },
  body: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  name: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: "800",
    color: colors.navy,
  },
  verifiedDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.verified,
    alignItems: "center",
    justifyContent: "center",
  },
  verifiedCheck: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "900",
    lineHeight: 12,
  },
  meta: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  stars: {
    fontSize: 11,
    letterSpacing: 1,
    color: colors.gold,
  },
  ratingNum: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.navy,
  },
  reviews: {
    fontSize: 11,
    color: colors.muted,
  },
  badgeRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  boostedPill: {
    backgroundColor: "rgba(166,124,45,0.14)",
  },
  boostedPillText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.boosted,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  price: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "800",
    color: colors.navy,
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  btn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: "center",
    minWidth: 64,
  },
  chatBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.navy,
  },
  chatText: {
    fontWeight: "800",
    fontSize: 13,
    color: colors.navy,
  },
  bookBtn: {
    backgroundColor: colors.navy,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
  bookText: {
    fontWeight: "800",
    fontSize: 13,
    color: colors.gold,
  },
});
