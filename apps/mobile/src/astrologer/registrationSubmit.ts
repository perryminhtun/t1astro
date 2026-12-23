import type { AstrologerDict } from "@/i18n/astrologerStrings";

export function registrationErrorCode(error: unknown): string {
  if (error instanceof TypeError) return "network_error";
  if (!(error instanceof Error)) return "submit_failed";
  const message = error.message.trim();
  if (!message) return "submit_failed";
  if (message.startsWith("VALIDATION:")) {
    return message.slice("VALIDATION:".length) || "submit_failed";
  }
  if (
    message === "Failed to fetch" ||
    message === "Network request failed" ||
    message.startsWith("HTTP_5")
  ) {
    return "network_error";
  }
  if (message.startsWith("HTTP_")) return "submit_failed";
  if (/^[a-z0-9_]+$/.test(message)) return message;
  return "submit_failed";
}

export function isAlreadySubmittedCode(code: string): boolean {
  return code === "already_pending" || code === "already_approved";
}

export function messageForRegistrationError(
  code: string,
  a: AstrologerDict,
): string {
  switch (code) {
    case "transaction_id_required":
      return a.errorTransactionIdRequired;
    case "payment_slip_required":
      return a.errorSlipRequired;
    case "payment_slip_invalid":
      return a.errorSlipInvalid;
    case "payment_slip_too_large":
      return a.errorSlipTooLarge;
    case "terms_required":
      return a.errorTermsRequired;
    case "payout_name_required":
      return a.errorPayoutNameRequired;
    case "payout_account_required":
    case "payout_method_invalid":
      return a.errorPayoutAccountRequired;
    case "display_name_required":
      return a.errorDisplayNameRequired;
    case "phone_required":
      return a.errorPhoneRequired;
    case "phone_invalid":
      return a.errorPhoneInvalid;
    case "city_required":
      return a.errorCityRequired;
    case "experience_required":
      return a.errorExperienceRequired;
    case "experience_invalid":
      return a.errorExperienceInvalid;
    case "specialties_required":
      return a.errorSpecialtiesRequired;
    case "languages_required":
      return a.errorLanguagesRequired;
    case "bio_required":
      return a.errorBioRequired;
    case "contact_required":
      return a.errorPhoneRequired;
    case "user_id_required":
      return a.errorSignInRequired;
    case "reg_payment_invalid":
    case "payment_method_invalid":
      return a.errorPaymentMethodInvalid;
    case "already_pending":
      return a.errorAlreadyPending;
    case "already_approved":
      return a.errorAlreadyApproved;
    case "network_error":
      return a.errorSubmitNetwork;
    default:
      return a.errorSubmitFailed;
  }
}
