import { Redirect } from "expo-router";

import { useAuth } from "@/auth/AuthContext";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function AstrologerDashboardScreen() {
  const { session } = useAuth();
  if (session?.user.astrologerStatus !== "approved") {
    return <Redirect href="/astrologer" />;
  }

  return (
    <PlaceholderScreen
      title="AstrologerDashboardScreen"
      subtitle="Approved astrologer home (placeholder). Assigned clients / readings land in Phase 2."
    />
  );
}
