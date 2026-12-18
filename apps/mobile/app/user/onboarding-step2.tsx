import { Redirect } from "expo-router";

/** Optional Step2 is the collapsed birth section on calculator home (D52). */
export default function OnboardingStep2Redirect() {
  return <Redirect href="/user" />;
}
