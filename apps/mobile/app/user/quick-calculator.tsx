import { NavLink } from "@/components/NavLink";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function QuickCalculatorScreen() {
  return (
    <PlaceholderScreen
      title="Quick Calculator"
      subtitle="Placeholder: name + DOB → weekday / Western age / lucky color & number (engine later)."
    >
      <NavLink href="/user/result" label="Go to Result" />
    </PlaceholderScreen>
  );
}
