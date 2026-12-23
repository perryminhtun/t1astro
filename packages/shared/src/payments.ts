/**
 * T1 Astro payment constants.
 * Receiving wallet is a temporary T1 Astro number for KBZPay, WavePay,
 * AYAPay, and MMQR. Do not invent other account numbers or QR payloads.
 */

export const T1_ASTRO_RECEIVING_WALLET = "09972992487";

/** Display name for the temporary T1 Astro receiving wallet. */
export const T1_ASTRO_RECEIVING_ACCOUNT_NAME = "T1 Astro";

export const ANNUAL_ASTROLOGER_REGISTRATION_FEE_MMK = 10_000;
export const MONTHLY_SUBSCRIPTION_MMK = 1_000;
export const YEARLY_SUBSCRIPTION_MMK = 10_000;
export const PLATFORM_COMMISSION_PERCENT = 10;

/** Decoded slip image limit used by the API and the mobile picker. */
export const MAX_PAYMENT_SLIP_BYTES = 1_500_000;

export const SUBSCRIPTION_PLANS = ["monthly", "yearly"] as const;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[number];

export const PAYMENT_METHODS = [
  "kbzpay",
  "wavepay",
  "ayapay",
  "mmqr",
] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYOUT_METHODS = [
  "kbzpay",
  "wavepay",
  "ayapay",
  "mmqr",
  "bank",
] as const;
export type PayoutMethod = (typeof PAYOUT_METHODS)[number];

export function isSubscriptionPlan(value: unknown): value is SubscriptionPlan {
  return (
    typeof value === "string" &&
    (SUBSCRIPTION_PLANS as readonly string[]).includes(value)
  );
}

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    typeof value === "string" &&
    (PAYMENT_METHODS as readonly string[]).includes(value)
  );
}

export function isPayoutMethod(value: unknown): value is PayoutMethod {
  return (
    typeof value === "string" &&
    (PAYOUT_METHODS as readonly string[]).includes(value)
  );
}

export function subscriptionAmountMmk(plan: SubscriptionPlan): number {
  return plan === "monthly"
    ? MONTHLY_SUBSCRIPTION_MMK
    : YEARLY_SUBSCRIPTION_MMK;
}
