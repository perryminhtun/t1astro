import { Image, StyleSheet, Text, View } from "react-native";

import { QrCodeMatrix } from "@/components/astrologer/QrCodeMatrix";
import { colors } from "@/theme/colors";

type Props = {
  displayName: string;
  verified: boolean;
  verifiedLabel: string;
  availableOnLabel: string;
  qrValue: string;
};

/** Branded share card: navy + gold, name, verified badge, logo, QR. */
export function AstrologerQrCard({
  displayName,
  verified,
  verifiedLabel,
  availableOnLabel,
  qrValue,
}: Props) {
  return (
    <View
      testID="astrologer-qr-card"
      accessibilityLabel="astrologer-qr-card"
      style={styles.card}
    >
      <View style={styles.header}>
        <Image
          accessibilityLabel="T1 Astro"
          source={require("../../../assets/t1-astro-logo.png")}
          style={styles.logo}
        />
        <View style={styles.brandCol}>
          <Text style={styles.brand}>T1 ASTRO</Text>
          <Text style={styles.available}>{availableOnLabel}</Text>
        </View>
      </View>

      <View style={styles.nameRow}>
        <Text style={styles.name} numberOfLines={2}>
          {displayName}
        </Text>
        {verified ? (
          <View style={styles.verified} accessibilityLabel={verifiedLabel}>
            <Text style={styles.verifiedCheck}>✓</Text>
            <Text style={styles.verifiedText}>{verifiedLabel}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.qrWrap}>
        <QrCodeMatrix value={qrValue} size={176} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.navy,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.gold,
    padding: 16,
    gap: 12,
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "stretch",
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: "#000",
  },
  brandCol: {
    flex: 1,
    gap: 2,
  },
  brand: {
    color: colors.gold,
    fontWeight: "800",
    letterSpacing: 1.2,
    fontSize: 14,
  },
  available: {
    color: "#F4E6C3",
    fontSize: 13,
    fontWeight: "600",
  },
  nameRow: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: 8,
  },
  name: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
  },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(200,157,76,0.16)",
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  verifiedCheck: {
    color: colors.gold,
    fontWeight: "900",
    fontSize: 12,
  },
  verifiedText: {
    color: colors.gold,
    fontWeight: "800",
    fontSize: 12,
  },
  qrWrap: {
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 12,
  },
});
