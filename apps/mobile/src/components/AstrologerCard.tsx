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
 * Directory card — avatar left; Featured/Boosted live in the text column
 * (above or beside the name), never over the avatar.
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

  const hasFeatured = astrologer.badges.includes("featured");
  const hasBoosted = astrologer.badges.includes("boosted");
  const showBadges = hasFeatured || hasBoosted;

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.avatar} accessibilityElementsHidden>
          <Text style={styles.avatarText}>{initials(astrologer.name)}</Text>
        </View>

        <View style={styles.body}>
          {showBadges ? (
            <View style={styles.badgeRow}>
              {hasFeatured ? (
                <View style={[styles.pill, styles.featuredPill]}>
                  <Text style={styles.featuredPillText}>{t.badgeFeatured}</Text>
                </View>
              ) : null}
              {hasBoosted ? (
                <View style={[styles.pill, styles.boostedPill]}>
                  <Text style={styles.boostedPillText}>{t.badgeBoosted}</Text>
                </View>
              ) : null}
            </View>
          ) : null}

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
            {[0, 1, 2, 3, 4].map((i) => (
              <Text key={i} style={styles.star}>
                {"\u2605\uFE0E"}
              </Text>
            ))}
            <Text style={styles.ratingNum}>{astrologer.rating.toFixed(1)}</Text>
            <Text style={styles.reviews}>· {astrologer.reviewCount}+</Text>
          </View>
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

const STAR_GOLD = "#C89D4C";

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
    alignItems: "flex-start",
    gap: 12,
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
    flexShrink: 0,
  },
  avatarText: {
    color: colors.gold,
    fontWeight: "800",
    fontSize: 20,
    letterSpacing: 0.5,
  },
  body: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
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
    lineHeight: 18,
    color: colors.muted,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 2,
  },
  star: {
    fontSize: 12,
    lineHeight: 14,
    color: STAR_GOLD,
  },
  ratingNum: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: "700",
    color: colors.navy,
  },
  reviews: {
    fontSize: 11,
    color: colors.muted,
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  featuredPill: {
    backgroundColor: colors.navy,
    borderColor: colors.gold,
  },
  featuredPillText: {
    fontSize: 10,
    lineHeight: 16,
    fontWeight: "800",
    color: colors.gold,
  },
  boostedPill: {
    backgroundColor: "rgba(166,124,45,0.14)",
    borderColor: colors.boosted,
  },
  boostedPillText: {
    fontSize: 10,
    lineHeight: 16,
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
