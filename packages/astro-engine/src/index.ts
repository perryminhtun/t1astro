/**
 * Pure TypeScript Phase 1 calculation engine.
 * DOB-only math: weekday, Western completed years (Asia/Yangon), lucky color/number.
 * Birth time / city are unused. Wednesday stays the default Wednesday rule.
 */

import { fallbackReadingTemplate, type FallbackLang } from "@t1astro/astro-content";
import {
  WEEKDAY_KEYS,
  ageRulesV1,
  luckyRulesV1,
  type LuckyDayRule,
  type RuleLang,
  type WeekdayKey,
} from "@t1astro/astro-rules";

export type DobParts = {
  day: number;
  month: number;
  year: number;
};

export type DobInvalidReason =
  | "incomplete"
  | "impossible"
  | "future"
  | "out_of_range";

export type DobValidation =
  | { ok: true; dob: DobParts }
  | { ok: false; reason: DobInvalidReason };

export type LuckySelection = {
  weekdayKey: WeekdayKey;
  weekdayIndex: number;
  weekdayName: string;
  luckyColorName: string;
  luckyColorAlt: string | null;
  luckyColorHex: string;
  luckyNumber: number;
  rulesVersion: string;
  signOffRequired: boolean;
};

export type Phase1MathResult = {
  age: number;
  weekdayIndex: number;
  weekdayKey: WeekdayKey;
  weekdayName: string;
  luckyColorName: string;
  luckyColorAlt: string | null;
  luckyColorHex: string;
  luckyNumber: number;
  rulesVersion: string;
  signOffRequired: boolean;
  periodKey: string;
};

export type ReadingLang = FallbackLang;

export type ReadingResolution = {
  text: string;
  status: "ready" | "fallback";
  source: "cache" | "fallback";
  cacheKey: string;
};

export type CachedReadingLookup = (
  cacheKey: string,
) => string | null | undefined | Promise<string | null | undefined>;

const YANGON = ageRulesV1.timezone || "Asia/Yangon";

export function stubEngineReady(): true {
  return true;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Calendar Y-M-D in Asia/Yangon for a given instant. */
export function yangonDateParts(now: Date = new Date()): DobParts {
  const formatted = new Intl.DateTimeFormat("en-CA", {
    timeZone: YANGON,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const [yearText, monthText, dayText] = formatted.split("-");
  return {
    year: Number(yearText),
    month: Number(monthText),
    day: Number(dayText),
  };
}

export function periodKeyFromParts(parts: DobParts): string {
  return `${parts.year}-${pad2(parts.month)}`;
}

export function yangonPeriodKey(now: Date = new Date()): string {
  return periodKeyFromParts(yangonDateParts(now));
}

function compareYmd(a: DobParts, b: DobParts): number {
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function validateDob(
  input: { day: number; month: number; year: number },
  today: DobParts = yangonDateParts(),
): DobValidation {
  const { day, month, year } = input;
  if (
    !Number.isInteger(day) ||
    !Number.isInteger(month) ||
    !Number.isInteger(year)
  ) {
    return { ok: false, reason: "incomplete" };
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { ok: false, reason: "impossible" };
  }
  if (day > daysInMonth(year, month)) {
    return { ok: false, reason: "impossible" };
  }
  if (year < ageRulesV1.minYear) {
    return { ok: false, reason: "out_of_range" };
  }
  const dob = { day, month, year };
  if (compareYmd(dob, today) > 0) {
    return { ok: false, reason: "future" };
  }
  return { ok: true, dob };
}

export function isValidDob(dob: DobParts, today?: DobParts): boolean {
  return validateDob(dob, today).ok;
}

/** Weekday from a Gregorian calendar date. 0 = Sunday … 6 = Saturday. */
export function weekdayIndexFromDob(dob: DobParts): number {
  return new Date(Date.UTC(dob.year, dob.month - 1, dob.day)).getUTCDay();
}

export function weekdayKeyFromIndex(index: number): WeekdayKey {
  return WEEKDAY_KEYS[index] ?? "sun";
}

function birthdayInYear(dob: DobParts, year: number): DobParts {
  if (dob.month === 2 && dob.day === 29 && !isLeapYear(year)) {
    return { year, month: 3, day: 1 };
  }
  return { year, month: dob.month, day: dob.day };
}

/** Western completed years as of the Asia/Yangon calendar date. */
export function westernCompletedAge(
  dob: DobParts,
  today: DobParts = yangonDateParts(),
): number {
  let age = today.year - dob.year;
  const birthday = birthdayInYear(dob, today.year);
  if (compareYmd(today, birthday) < 0) age -= 1;
  return Math.max(0, age);
}

function dayRule(weekdayIndex: number): LuckyDayRule {
  const key = weekdayKeyFromIndex(weekdayIndex);
  const rule = luckyRulesV1.days[key];
  if (!rule || !rule.enabled) {
    throw new Error(`Missing enabled lucky rule for weekday ${key}`);
  }
  return rule;
}

function localizedColor(
  rule: LuckyDayRule,
  lang: RuleLang,
): { name: string; alt: string | null } {
  const entry = rule.color.name[lang] ?? rule.color.name.my;
  return { name: entry.primary, alt: entry.alt ?? null };
}

/**
 * Lucky number from the versioned table.
 * Default method is age_parity: even age → first number, odd age → second.
 */
export function selectLuckyNumber(age: number, numbers: number[]): number {
  const method = luckyRulesV1.selection.number.method;
  if (method !== "age_parity") {
    throw new Error(`Unsupported lucky number method: ${method}`);
  }
  const evenIndex = luckyRulesV1.selection.number.evenIndex;
  const oddIndex = luckyRulesV1.selection.number.oddIndex;
  const index = age % 2 === 0 ? evenIndex : oddIndex;
  const value = numbers[index];
  if (value == null) {
    throw new Error("Lucky number pair is incomplete");
  }
  return value;
}

export function lookupLucky(
  weekdayIndex: number,
  age: number,
  lang: RuleLang = "my",
): LuckySelection {
  const rule = dayRule(weekdayIndex);
  const color = localizedColor(rule, lang);
  return {
    weekdayKey: weekdayKeyFromIndex(weekdayIndex),
    weekdayIndex,
    weekdayName: rule.name[lang] ?? rule.name.my,
    luckyColorName: color.name,
    luckyColorAlt: color.alt,
    luckyColorHex: rule.color.hex,
    luckyNumber: selectLuckyNumber(age, rule.numbers),
    rulesVersion: luckyRulesV1.version,
    signOffRequired: luckyRulesV1.signOffRequired,
  };
}

export function calculatePhase1(
  dob: DobParts,
  options: { lang?: RuleLang; today?: DobParts } = {},
): Phase1MathResult | null {
  const today = options.today ?? yangonDateParts();
  const valid = validateDob(dob, today);
  if (!valid.ok) return null;
  const lang = options.lang ?? "my";
  const age = westernCompletedAge(valid.dob, today);
  const weekdayIndex = weekdayIndexFromDob(valid.dob);
  const lucky = lookupLucky(weekdayIndex, age, lang);
  return {
    age,
    weekdayIndex,
    weekdayKey: lucky.weekdayKey,
    weekdayName: lucky.weekdayName,
    luckyColorName: lucky.luckyColorName,
    luckyColorAlt: lucky.luckyColorAlt,
    luckyColorHex: lucky.luckyColorHex,
    luckyNumber: lucky.luckyNumber,
    rulesVersion: lucky.rulesVersion,
    signOffRequired: lucky.signOffRequired,
    periodKey: periodKeyFromParts(today),
  };
}

export function readingCacheKey(input: {
  lang: ReadingLang;
  dayOfWeek: number;
  age: number;
  periodKey: string;
}): string {
  const age = Math.min(Math.max(input.age, 0), 100);
  return `reading_v1_${input.lang}_${input.dayOfWeek}_${age}_${input.periodKey}`;
}

function sanitizeName(name: string): string {
  return name.replace(/[{}]/g, "").trim() || "friend";
}

/** Single-pass placeholder substitution. Name cannot introduce new placeholders. */
export function substituteReading(
  template: string,
  values: { name: string; luckyColor?: string; luckyNumber?: number },
): string {
  const name = sanitizeName(values.name);
  return template.replace(
    /\{name\}|\{luckyColor\}|\{luckyNumber\}/g,
    (token) => {
      if (token === "{name}") return name;
      if (token === "{luckyColor}") return values.luckyColor ?? "";
      return values.luckyNumber == null ? "" : String(values.luckyNumber);
    },
  );
}

export function aiGenerationConfigured(env: {
  AI_PROVIDER?: string;
  AI_MODEL?: string;
  AI_API_KEY?: string;
}): boolean {
  return Boolean(
    env.AI_PROVIDER?.trim() && env.AI_MODEL?.trim() && env.AI_API_KEY?.trim(),
  );
}

/**
 * Math is already done. Use a cached reading when present; otherwise the
 * static fallback file. This function never calls an AI provider.
 */
export async function resolveReading(input: {
  lang: ReadingLang;
  dayOfWeek: number;
  age: number;
  periodKey: string;
  name: string;
  luckyColor?: string;
  luckyNumber?: number;
  lookupCache?: CachedReadingLookup;
}): Promise<ReadingResolution> {
  const cacheKey = readingCacheKey(input);
  const cached = input.lookupCache ? await input.lookupCache(cacheKey) : null;
  if (cached && cached.trim()) {
    return {
      text: substituteReading(cached, input),
      status: "ready",
      source: "cache",
      cacheKey,
    };
  }
  const fallback = fallbackReadingTemplate(input.lang, input.dayOfWeek);
  return {
    text: substituteReading(fallback, input),
    status: "fallback",
    source: "fallback",
    cacheKey,
  };
}

export { luckyRulesV1, ageRulesV1 };
