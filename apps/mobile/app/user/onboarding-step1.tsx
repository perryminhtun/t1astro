import { Redirect } from "expo-router";

/** Step1 merged into calculator-first home (D52). */
export default function OnboardingStep1Redirect() {
  return <Redirect href="/user" />;
}
