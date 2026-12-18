import type { ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";

import { useAuth } from "@/auth/AuthContext";
import { colors } from "@/theme/colors";

type Props = {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  showLogout?: boolean;
  style?: ViewStyle;
};

export function PlaceholderScreen({
  title,
  subtitle,
  children,
  showLogout = true,
  style,
}: Props) {
  const { logout, session } = useAuth();

  return (
    <View style={[styles.root, style]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>T1 Astro</Text>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {session ? (
          <Text style={styles.meta}>
            Role stack: {session.primaryRole}
            {session.user.roles.length > 1
              ? ` · roles: ${session.user.roles.join(", ")}`
              : ""}
          </Text>
        ) : null}
        {children}
        {showLogout ? (
          <Pressable
            accessibilityRole="button"
            onPress={logout}
            style={styles.logout}
          >
            <Text style={styles.logoutText}>Log out</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 48,
    gap: 12,
  },
  brand: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: colors.brand,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.ink,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  meta: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
  },
  logout: {
    marginTop: 28,
    alignSelf: "flex-start",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: colors.ink,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});
