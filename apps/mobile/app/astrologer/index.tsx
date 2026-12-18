import { Redirect } from "expo-router";

import { useAuth } from "@/auth/AuthContext";
import { homeHrefForRole } from "@/navigation/roleHome";

/** Route by astrologer_status → dashboard / pending / suspended / apply. */
export default function AstrologerIndex() {
  const { session } = useAuth();
  if (!session) {
    return <Redirect href="/login" />;
  }
  return (
    <Redirect
      href={homeHrefForRole("astrologer", {
        astrologerStatus: session.user.astrologerStatus,
      })}
    />
  );
}
