import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.root}>
      <Text style={styles.brand}>T1 Astro</Text>
      <Text style={styles.body}>
        Mobile scaffold (Expo). Auth and onboarding UI land in later milestones.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    backgroundColor: "#f3efe6",
  },
  brand: {
    fontSize: 32,
    fontWeight: "700",
    color: "#0f6a5a",
    marginBottom: 12,
  },
  body: {
    fontSize: 16,
    lineHeight: 22,
    color: "#5a6478",
  },
});
