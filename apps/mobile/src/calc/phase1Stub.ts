/**
 * Phase 1 client stub math: Western completed-years age + calendar weekday.
 * Lucky color/number stay placeholders until astro-rules sign-off (do not invent).
 */

export type DobInput = {
  day: number;
  month: number;
  year: number;
};

export type Phase1CalcResult = {
  age: number;
  /** 0 = Sunday … 6 = Saturday (JS Date). */
  weekdayIndex: number;
  luckyColorName: string | null;
  luckyColorHex: string | null;
  luckyNumber: number | null;
};

export function isValidDob(dob: DobInput): boolean {
  const { day, month, year } = dob;
  if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) {
    return false;
  }
  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  const d = new Date(year, month - 1, day);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day
  );
}

/** Western completed years as of "today" (device local; Asia/Yangon later). */
export function westernCompletedAge(dob: DobInput, today = new Date()): number {
  let age = today.getFullYear() - dob.year;
  const beforeBirthday =
    today.getMonth() + 1 < dob.month ||
    (today.getMonth() + 1 === dob.month && today.getDate() < dob.day);
  if (beforeBirthday) age -= 1;
  return Math.max(0, age);
}

export function weekdayIndexFromDob(dob: DobInput): number {
  return new Date(dob.year, dob.month - 1, dob.day).getDay();
}

export function calculatePhase1Stub(dob: DobInput): Phase1CalcResult | null {
  if (!isValidDob(dob)) return null;
  return {
    age: westernCompletedAge(dob),
    weekdayIndex: weekdayIndexFromDob(dob),
    luckyColorName: null,
    luckyColorHex: null,
    luckyNumber: null,
  };
}
