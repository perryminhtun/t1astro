/**
 * Weekly Monday batch payout accounting.
 * Week window: Monday 00:00 through Sunday 23:59 Asia/Yangon.
 * User subscription and astrologer registration fees are 100% T1 Astro revenue.
 * A completed 1-on-1 consultation contributes 10% commission as T1 Astro
 * gross revenue; the remaining 90% is astrologer_payable (a liability).
 */

import { PLATFORM_COMMISSION_PERCENT } from "./payments.js";

export const PAYOUT_TIMEZONE = "Asia/Yangon";
export const YANGON_UTC_OFFSET_MS = (6 * 60 + 30) * 60 * 1000;

export const PAYOUT_BATCH_STATUSES = ["payout_pending", "paid_out"] as const;
export type PayoutBatchStatus = (typeof PAYOUT_BATCH_STATUSES)[number];

export const CONSULTATION_BOOKING_STATUSES = [
  "pending_verification",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type ConsultationBookingStatus =
  (typeof CONSULTATION_BOOKING_STATUSES)[number];

export const WEEKLY_PAYOUT_COPY_MY =
  "အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ ပြီးစီးသော ဟောပြောမှုများကို တနင်္လာနေ့တိုင်း ၁၀% ကော်မရှင်ဖြတ်၍ စုပေါင်း လွှဲပေးပါမည်။";

export type YangonParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
};

export type PayoutWeek = {
  weekStartDate: string;
  weekEndDate: string;
  startMs: number;
  endMs: number;
};

export type ConsultationSplit = {
  grossMmk: number;
  commission10pctMmk: number;
  netPayout90pctMmk: number;
  t1AstroRevenueMmk: number;
  astrologerPayableMmk: number;
};

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatIsoDate(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

/** Wall-clock parts in Asia/Yangon (UTC+06:30, no DST). */
export function yangonParts(date: Date): YangonParts {
  const shifted = new Date(date.getTime() + YANGON_UTC_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
    weekday: shifted.getUTCDay(),
  };
}

export function yangonLocalToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
  ms = 0,
): number {
  return (
    Date.UTC(year, month - 1, day, hour, minute, second, ms) -
    YANGON_UTC_OFFSET_MS
  );
}

function addCalendarDays(
  year: number,
  month: number,
  day: number,
  delta: number,
): { year: number; month: number; day: number } {
  const utc = new Date(Date.UTC(year, month - 1, day + delta));
  return {
    year: utc.getUTCFullYear(),
    month: utc.getUTCMonth() + 1,
    day: utc.getUTCDate(),
  };
}

/** Monday–Sunday week that contains `now` in Asia/Yangon. */
export function yangonWeekContaining(now: Date): PayoutWeek {
  const parts = yangonParts(now);
  const daysFromMonday = parts.weekday === 0 ? 6 : parts.weekday - 1;
  const monday = addCalendarDays(
    parts.year,
    parts.month,
    parts.day,
    -daysFromMonday,
  );
  const sunday = addCalendarDays(monday.year, monday.month, monday.day, 6);
  return {
    weekStartDate: formatIsoDate(monday.year, monday.month, monday.day),
    weekEndDate: formatIsoDate(sunday.year, sunday.month, sunday.day),
    startMs: yangonLocalToUtcMs(monday.year, monday.month, monday.day, 0, 0, 0),
    endMs: yangonLocalToUtcMs(
      sunday.year,
      sunday.month,
      sunday.day,
      23,
      59,
      59,
      999,
    ),
  };
}

/** Previous Monday–Sunday week (Sunday 23:59 Asia/Yangon cutoff). */
export function previousPayoutWeek(now: Date = new Date()): PayoutWeek {
  const current = yangonWeekContaining(now);
  const [year, month, day] = current.weekStartDate.split("-").map(Number);
  const prevMonday = addCalendarDays(year!, month!, day!, -7);
  const prevSunday = addCalendarDays(
    prevMonday.year,
    prevMonday.month,
    prevMonday.day,
    6,
  );
  return {
    weekStartDate: formatIsoDate(
      prevMonday.year,
      prevMonday.month,
      prevMonday.day,
    ),
    weekEndDate: formatIsoDate(prevSunday.year, prevSunday.month, prevSunday.day),
    startMs: yangonLocalToUtcMs(
      prevMonday.year,
      prevMonday.month,
      prevMonday.day,
      0,
      0,
      0,
    ),
    endMs: yangonLocalToUtcMs(
      prevSunday.year,
      prevSunday.month,
      prevSunday.day,
      23,
      59,
      59,
      999,
    ),
  };
}

export function isMondayInYangon(now: Date = new Date()): boolean {
  return yangonParts(now).weekday === 1;
}

export function completedAtInWeek(
  completedAt: string | null | undefined,
  week: PayoutWeek,
): boolean {
  if (!completedAt) return false;
  const ms = Date.parse(completedAt);
  if (Number.isNaN(ms)) return false;
  return ms >= week.startMs && ms <= week.endMs;
}

export function splitConsultationFee(feeMmk: number): ConsultationSplit {
  const grossMmk = Math.max(0, Math.round(feeMmk));
  const commission10pctMmk = Math.round(
    (grossMmk * PLATFORM_COMMISSION_PERCENT) / 100,
  );
  const netPayout90pctMmk = grossMmk - commission10pctMmk;
  return {
    grossMmk,
    commission10pctMmk,
    netPayout90pctMmk,
    t1AstroRevenueMmk: commission10pctMmk,
    astrologerPayableMmk: netPayout90pctMmk,
  };
}

/** Subscription and registration fees are 100% T1 Astro revenue. */
export function platformFeeRevenueMmk(amountMmk: number): {
  t1AstroRevenueMmk: number;
  astrologerPayableMmk: number;
  entersPayout: false;
} {
  return {
    t1AstroRevenueMmk: Math.max(0, Math.round(amountMmk)),
    astrologerPayableMmk: 0,
    entersPayout: false,
  };
}

export function isPayoutBatchStatus(
  value: unknown,
): value is PayoutBatchStatus {
  return (
    typeof value === "string" &&
    (PAYOUT_BATCH_STATUSES as readonly string[]).includes(value)
  );
}

export function isConsultationBookingStatus(
  value: unknown,
): value is ConsultationBookingStatus {
  return (
    typeof value === "string" &&
    (CONSULTATION_BOOKING_STATUSES as readonly string[]).includes(value)
  );
}
