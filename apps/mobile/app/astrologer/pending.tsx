import { Redirect } from "expo-router";

import { useAuth } from "@/auth/AuthContext";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function AstrologerPendingScreen() {
  const { session } = useAuth();
  if (session?.user.astrologerStatus !== "pending") {
    return <Redirect href="/astrologer" />;
  }

  return (
    <PlaceholderScreen
      title="AstrologerPendingScreen"
      subtitle="Application awaiting admin approval. No marketplace tools until approved."
    />
  );
}
