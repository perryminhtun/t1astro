const PLACEHOLDER_NAMES = new Set(["google user", "phone user"]);

/** True when the value is empty or a stub auth label, not a user-entered name. */
export function isPlaceholderDisplayName(
  value: string | null | undefined,
): boolean {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return true;
  return PLACEHOLDER_NAMES.has(trimmed.toLowerCase());
}

/** Real saved or entered name, or empty string when none exists. */
export function realDisplayName(
  value: string | null | undefined,
): string {
  const trimmed = (value ?? "").trim();
  return isPlaceholderDisplayName(trimmed) ? "" : trimmed;
}
