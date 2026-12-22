import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { astrologerQrUrl, canShowAstrologerQr } from "@/astrologer/publicSlug";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import { AstrologerQrCard } from "@/components/astrologer/AstrologerQrCard";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import type { UiLocale } from "@/i18n/strings";
import {
  copyPublicLink,
  downloadQrOnlyPng,
  saveShareCardPng,
} from "@/services/qrExport";
import { colors } from "@/theme/colors";

type Props = {
  status: string | null | undefined;
  displayName: string;
  publicSlug: string | null;
  verified: boolean;
  locale: UiLocale;
};

/**
 * Profile / marketing QR tools.
 * Renders nothing unless status === 'approved' and a public slug exists.
 */
export function QrShareSection({
  status,
  displayName,
  publicSlug,
  verified,
  locale,
}: Props) {
  const a = useAstrologerCopy(locale);
  const [toast, setToast] = useState<string | null>(null);

  if (!canShowAstrologerQr(status, publicSlug) || !publicSlug) {
    return null;
  }

  const url = astrologerQrUrl(publicSlug);

  function flash(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 1800);
  }

  return (
    <AstroSectionCard title={a.myQrShare} hint={a.qrShareHint}>
      <View testID="qr-share-section" accessibilityLabel="qr-share-section">
        <AstrologerQrCard
          displayName={displayName}
          verified={verified}
          verifiedLabel={a.verifiedBadge}
          availableOnLabel={a.availableOnT1Astro}
          qrValue={url}
        />
        <Text selectable style={styles.link}>
          {url}
        </Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            testID="download-qr-only"
            onPress={() => {
              void downloadQrOnlyPng({
                value: url,
                filename: `${publicSlug}-qr.png`,
              }).catch(() => flash(a.qrActionFailed));
            }}
            style={styles.btn}
          >
            <Text style={styles.btnText}>{a.downloadQrOnly}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            testID="save-share-card"
            onPress={() => {
              void saveShareCardPng({
                value: url,
                displayName,
                verifiedLabel: a.verifiedBadge,
                availableOnLabel: a.availableOnT1Astro,
                filename: `${publicSlug}-card.png`,
              }).catch(() => flash(a.qrActionFailed));
            }}
            style={[styles.btn, styles.btnPrimary]}
          >
            <Text style={[styles.btnText, styles.btnPrimaryText]}>
              {a.saveShareCard}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            testID="copy-public-link"
            onPress={() => {
              void copyPublicLink(url)
                .then(() => flash(a.linkCopied))
                .catch(() => flash(a.qrActionFailed));
            }}
            style={styles.btn}
          >
            <Text style={styles.btnText}>{a.copyLink}</Text>
          </Pressable>
        </View>
        {toast ? (
          <View testID="qr-toast" style={styles.toast}>
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        ) : null}
      </View>
    </AstroSectionCard>
  );
}

const styles = StyleSheet.create({
  link: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
  },
  actions: {
    marginTop: 10,
    gap: 8,
  },
  btn: {
    alignSelf: "stretch",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
  },
  btnPrimary: {
    backgroundColor: colors.navy,
  },
  btnText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.navy,
    textAlign: "center",
  },
  btnPrimaryText: {
    color: colors.gold,
  },
  toast: {
    marginTop: 10,
    alignSelf: "stretch",
    backgroundColor: colors.navy,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  toastText: {
    color: colors.gold,
    fontWeight: "700",
    textAlign: "center",
    fontSize: 13,
  },
});
