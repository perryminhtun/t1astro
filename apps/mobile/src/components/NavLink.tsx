import { Link, type Href } from "expo-router";
import { StyleSheet, Text } from "react-native";

import { colors } from "@/theme/colors";

type Props = {
  href: Href;
  label: string;
};

export function NavLink({ href, label }: Props) {
  return (
    <Link href={href} style={styles.link}>
      <Text style={styles.text}>{label}</Text>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: "#e4ebe8",
  },
  text: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.brand,
  },
});
