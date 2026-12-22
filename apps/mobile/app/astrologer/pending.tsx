import { Redirect } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { AstroScreenChrome } from "@/components/astrologer/AstroScreenChrome";
import { AstroSectionCard } from "@/components/astrologer/AstroSectionCard";
import { useLocale } from "@/i18n/LocaleContext";
import { useAstrologerCopy } from "@/i18n/astrologerStrings";
import { getPendingApplicationSnapshot } from "@/services/astrologerService";
import { colors } from "@/theme/colors";

export default function AstrologerPendingScreen() {
  const { session } = useAuth();
  const { locale } = useLocale();
  const a = useAstrologerCopy(locale);
  const snap = getPendingApplicationSnapshot();

  if (session?.user.astrologerStatus !== "pending") {
    return <Redirect href="/astrologer" />;
  }

  const feeLabel =
    snap.registrationFeeStatus === "paid"
      ? a.feePaid
      : snap.registrationFeeStatus === "waived"
        ? a.feeWaived
        : a.feeUnpaid;

  return (
    <AstroScreenChrome title={a.pendingTitle} subtitle={a.pendingSubtitle}>
      <View style={styles.stack} testID="pending-no-qr">
        <AstroSectionCard title={a.pendingVerification}>
          <Text style={styles.value}>{a.pendingVerificationDone}</Text>
        </AstroSectionCard>
        <AstroSectionCard title={a.pendingProfile}>
          <Text style={styles.value}>{snap.profileCompletenessPct}%</Text>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                { width: `${snap.profileCompletenessPct}%` },
              ]}
            />
          </View>
        </AstroSectionCard>
        <AstroSectionCard title={a.pendingRegistration}>
          <Text style={styles.value}>{feeLabel}</Text>
        </AstroSectionCard>
        <AstroSectionCard title={a.pendingApproval}>
          <Text style={styles.badge}>{snap.approvalStatus}</Text>
          <Text style={styles.meta}>
            {a.supportContact}: {snap.supportEmail}
          </Text>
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
  value: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.navy,
  },
  meta: {
    fontSize: 13,
    color: colors.muted,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#EEF1F6",
    color: colors.navy,
    fontWeight: "800",
    textTransform: "uppercase",
    fontSize: 12,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EEF1F6",
    overflow: "hidden",
  },
  barFill: {
    height: 8,
    backgroundColor: colors.gold,
  },
});
