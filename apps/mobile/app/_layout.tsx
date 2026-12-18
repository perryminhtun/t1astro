import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

/**
 * Auth (later milestones): Google Sign-In + Phone OTP only.
 * Onboarding: Step1 name + DOB DD/MM/YYYY (required); Step2 birth time + city (optional skip).
 * Phase 1 math remains DOB-only.
 */
export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
