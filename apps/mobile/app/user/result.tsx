import { NavLink } from "@/components/NavLink";
import { PlaceholderScreen } from "@/components/PlaceholderScreen";

export default function ResultScreen() {
  return (
    <PlaceholderScreen
      title="Result"
      subtitle="Placeholder: birthday weekday, age, lucky color/number, cached reading."
    >
      <NavLink href="/user/share-card" label="Open Share Card" />
    </PlaceholderScreen>
  );
}
