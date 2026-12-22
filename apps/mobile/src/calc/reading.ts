import {
  resolveReading,
  substituteReading,
  type ReadingResolution,
} from "@t1astro/astro-engine";
import { fallbackReadingTemplate } from "@t1astro/astro-content";

import { getApiBaseUrl } from "@/config/api";

export type CalculatorReading = ReadingResolution;

type ApiCalculationResponse = {
  reading?: {
    text?: string;
    status?: "ready" | "fallback";
    source?: "cache" | "fallback";
    cacheKey?: string;
  };
};

/** Immediate fallback from the bundled template file. */
export function localFallbackReading(input: {
  lang: "my" | "en" | "zh";
  dayOfWeek: number;
  name: string;
  luckyColor: string;
  luckyNumber: number;
}): CalculatorReading {
  return {
    text: substituteReading(fallbackReadingTemplate(input.lang, input.dayOfWeek), {
      name: input.name,
      luckyColor: input.luckyColor,
      luckyNumber: input.luckyNumber,
    }),
    status: "fallback",
    source: "fallback",
    cacheKey: "",
  };
}

/**
 * Math is already computed. Prefer a cached reading from the API, then the
 * static fallback file. Never calls a paid AI provider from the app.
 */
export async function loadCalculatorReading(input: {
  lang: "my" | "en" | "zh";
  dayOfWeek: number;
  age: number;
  periodKey: string;
  name: string;
  luckyColor: string;
  luckyNumber: number;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
}): Promise<CalculatorReading> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/calculations`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        subject_name: input.name,
        birth_day: input.birthDay,
        birth_month: input.birthMonth,
        birth_year: input.birthYear,
        lang: input.lang,
      }),
    });
    if (response.ok) {
      const body = (await response.json()) as ApiCalculationResponse;
      if (body.reading?.text) {
        return {
          text: body.reading.text,
          status: body.reading.status ?? "fallback",
          source: body.reading.source ?? "fallback",
          cacheKey: body.reading.cacheKey ?? "",
        };
      }
    }
  } catch {
    // API may be unreachable in local Expo; fall through to the bundled fallback.
  }

  return resolveReading({
    lang: input.lang,
    dayOfWeek: input.dayOfWeek,
    age: input.age,
    periodKey: input.periodKey,
    name: input.name,
    luckyColor: input.luckyColor,
    luckyNumber: input.luckyNumber,
  });
}
