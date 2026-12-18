import { Redirect } from "expo-router";

/**
 * Legacy apply route — rejected / none now use AstrologerRegisterScreen.
 * Kept so old deep links still resolve.
 */
export default function AstrologerApplyRedirect() {
  return <Redirect href="/astrologer/register" />;
}
