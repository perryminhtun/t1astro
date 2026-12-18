/** Format integer MMK with locale-aware grouping (e.g. 45,000). */
export function formatMmk(amount: number, locale: "my" | "en" | "zh"): string {
  const tag = locale === "zh" ? "zh-CN" : locale === "my" ? "en-US" : "en-US";
  return new Intl.NumberFormat(tag).format(amount);
}

/** Booking-compatible session rate label, e.g. "45,000 MMK / session". */
export function formatSessionRate(
  amountMmk: number,
  locale: "my" | "en" | "zh",
  perSessionLabel: string,
): string {
  return `${formatMmk(amountMmk, locale)} MMK ${perSessionLabel}`;
}
