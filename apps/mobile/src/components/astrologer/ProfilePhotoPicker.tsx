import * as ImagePicker from "expo-image-picker";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/theme/colors";

export function ProfilePhotoPicker({
  label,
  optionalLabel,
  pickLabel,
  changeLabel,
  previewUri,
  onChange,
}: {
  label: string;
  optionalLabel: string;
  pickLabel: string;
  changeLabel: string;
  previewUri: string;
  onChange: (uri: string) => void;
}) {
  async function pick() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted && permission.status !== "granted") {
      // Web file dialogs do not always expose a permission prompt.
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (result.canceled || !result.assets[0]?.uri) return;
    onChange(result.assets[0].uri);
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>
        {label}
        <Text style={styles.optional}> {optionalLabel}</Text>
      </Text>
      <View style={styles.row}>
        <View style={styles.previewFrame}>
          {previewUri ? (
            <Image
              accessibilityLabel={label}
              source={{ uri: previewUri }}
              style={styles.preview}
            />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderMark}>+</Text>
            </View>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={previewUri ? changeLabel : pickLabel}
          onPress={() => void pick()}
          style={styles.btn}
        >
          <Text style={styles.btnText}>
            {previewUri ? changeLabel : pickLabel}
          </Text>
        </Pressable>
      </View>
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
  optional: {
    fontWeight: "600",
    textTransform: "none",
    letterSpacing: 0,
    color: colors.muted,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  previewFrame: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#EEF1F6",
  },
  preview: {
    width: 72,
    height: 72,
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderMark: {
    fontSize: 28,
    lineHeight: 32,
    color: colors.muted,
    fontWeight: "600",
  },
  btn: {
    borderWidth: 1,
    borderColor: colors.navy,
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 44,
    justifyContent: "center",
    backgroundColor: "#FBFCFF",
  },
  btnText: {
    color: colors.navy,
    fontWeight: "700",
    fontSize: 14,
  },
});
