import { useMemo } from "react";
import { StyleSheet, View } from "react-native";

import { buildQrMatrix, isQrModuleDark } from "@/astrologer/qrMatrix";
import { colors } from "@/theme/colors";

type Props = {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
};

/** Renders a scannable QR from the public profile URL. */
export function QrCodeMatrix({
  value,
  size = 168,
  darkColor = colors.navy,
  lightColor = "#FFFFFF",
}: Props) {
  const matrix = useMemo(() => buildQrMatrix(value), [value]);
  const cell = size / matrix.size;
  const cells = [];
  for (let y = 0; y < matrix.size; y += 1) {
    for (let x = 0; x < matrix.size; x += 1) {
      if (!isQrModuleDark(matrix, x, y)) continue;
      cells.push(
        <View
          key={`${x}-${y}`}
          style={{
            position: "absolute",
            left: x * cell,
            top: y * cell,
            width: cell + 0.4,
            height: cell + 0.4,
            backgroundColor: darkColor,
          }}
        />,
      );
    }
  }

  return (
    <View
      accessibilityLabel="QR code"
      style={[
        styles.wrap,
        { width: size, height: size, backgroundColor: lightColor },
      ]}
    >
      {cells}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: "hidden",
  },
});
