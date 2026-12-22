/**
 * Myanmar mobile numbers as users type them: 09..., 9..., or +959...
 * Returns E.164 (+959...) when the input can be read as a Myanmar mobile.
 */

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Strip spaces and punctuation while the user is typing. */
export function sanitizePhoneDraft(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const leadingPlus = trimmed.startsWith("+");
  let compact = trimmed.replace(/[^\d+]/g, "");
  if (leadingPlus) {
    compact = `+${compact.replace(/\+/g, "")}`;
  } else {
    compact = compact.replace(/\+/g, "");
  }

  // Field starts as +959; a following 09 must not become +95909...
  if (compact.startsWith("+95909")) {
    return `+959${compact.slice(6)}`;
  }
  if (compact.startsWith("95909")) {
    return `+959${compact.slice(5)}`;
  }
  return compact;
}

/**
 * Normalize 09 / 9 / 959 / +959 (and +95909) forms to +959...
 * Empty input stays empty. Unrecognized values are returned compacted.
 */
export function normalizeMyanmarPhone(raw: string): string {
  const draft = sanitizePhoneDraft(raw);
  if (!draft) return "";

  let digits = digitsOnly(draft);
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("9509")) {
    digits = `959${digits.slice(4)}`;
  } else if (digits.startsWith("09")) {
    digits = `959${digits.slice(2)}`;
  } else if (digits.startsWith("9") && !digits.startsWith("95")) {
    digits = `95${digits}`;
  } else if (digits.startsWith("959")) {
    // already country + mobile prefix
  } else if (digits.startsWith("95")) {
    digits = `959${digits.slice(2)}`;
  }

  return digits ? `+${digits}` : "";
}

export function phoneForOtpSubmit(raw: string): string {
  const normalized = normalizeMyanmarPhone(raw);
  if (normalized && normalized !== "+959") {
    return normalized;
  }
  return "+959000000000";
}

/** Myanmar mobile in E.164: +959 plus 7–10 subscriber digits. */
export function isValidMyanmarMobile(raw: string): boolean {
  return /^\+959\d{7,10}$/.test(normalizeMyanmarPhone(raw));
}
