import { NavLink } from "@/components/NavLink";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function AdminHomeScreen() {
  return (
    <PlaceholderScreen
      title="Admin"
      subtitle="Mobile admin stubs. Full admin console also planned for web."
    >
      <NavLink
        href="/admin/astrologer-approvals"
        label="Astrologer approvals"
      />
      <NavLink href="/admin/weekly-payouts" label="Weekly payout queue" />
      <NavLink href="/admin/opex-entry" label="Opex entry" />
      <NavLink href="/admin/metrics" label="Key metrics" />
    </PlaceholderScreen>
  );
}
