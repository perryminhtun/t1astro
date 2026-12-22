import * as ImagePicker from "expo-image-picker";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { normalizeSlipMime, type PaymentSlip } from "@/payments/slip";
import { colors } from "@/theme/colors";

export function SlipPicker({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: PaymentSlip | null;
  onChange: (slip: PaymentSlip | null) => void;
}) {
  async function pick() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted && permission.status !== "granted") {
      // Web file dialogs do not always expose a permission prompt.
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const fileName = asset.fileName || "payment-slip.jpg";
    const mimeType = normalizeSlipMime(asset.mimeType, fileName);
    if (!mimeType || !asset.base64) return;
    onChange({
      mimeType,
      base64: asset.base64,
      previewUri: asset.uri,
      fileName,
    });
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Pressable accessibilityRole="button" onPress={() => void pick()} style={styles.btn}>
        <Text style={styles.btnText}>{value ? value.fileName : hint}</Text>
      </Pressable>
      {value ? (
        <Image source={{ uri: value.previewUri }} style={styles.preview} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    color: colors.muted,
  },
  btn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#FBFCFF",
  },
  btnText: {
    color: colors.navy,
    fontWeight: "700",
    fontSize: 14,
  },
  preview: {
    width: "100%",
    height: 160,
    borderRadius: 8,
    backgroundColor: "#EEF1F6",
  },
});
