import {
  calculatePhase1,
  resolveReading,
  validateDob,
  yangonDateParts,
  type ReadingLang,
} from "@t1astro/astro-engine";

export type CalculationRequest = {
  subject_name?: unknown;
  birth_day?: unknown;
  birth_month?: unknown;
  birth_year?: unknown;
  lang?: unknown;
};

export type CachedReadingStore = {
  get(cacheKey: string): Promise<string | null> | string | null;
};

const LANGS = new Set(["my", "en", "zh"]);

function asLang(value: unknown): ReadingLang {
  return typeof value === "string" && LANGS.has(value)
    ? (value as ReadingLang)
    : "my";
}

function asInt(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim()) return Number(value);
  return Number.NaN;
}

/** In-process cached_readings map. Empty until a row is stored. */
export function createMemoryReadingStore(
  seed: Record<string, string> = {},
): CachedReadingStore {
  const rows = new Map(Object.entries(seed));
  return {
    get(cacheKey: string) {
      return rows.get(cacheKey) ?? null;
    },
  };
}

export async function buildCalculationResponse(
  body: CalculationRequest,
  store: CachedReadingStore,
  today = yangonDateParts(),
) {
  const name = typeof body.subject_name === "string" ? body.subject_name.trim() : "";
  if (!name) {
    return { status: 400 as const, body: { error: "name_required" } };
  }
  if (name.length > 50) {
    return { status: 400 as const, body: { error: "name_too_long" } };
  }

  const dob = {
    day: asInt(body.birth_day),
    month: asInt(body.birth_month),
    year: asInt(body.birth_year),
  };
  const valid = validateDob(dob, today);
  if (!valid.ok) {
    return {
      status: 400 as const,
      body: { error: "invalid_dob", reason: valid.reason },
    };
  }

  const lang = asLang(body.lang);
  const math = calculatePhase1(valid.dob, { lang, today });
  if (!math) {
    return {
      status: 400 as const,
      body: { error: "invalid_dob", reason: "impossible" },
    };
  }

  const reading = await resolveReading({
    lang,
    dayOfWeek: math.weekdayIndex,
    age: math.age,
    periodKey: math.periodKey,
    name,
    luckyColor: math.luckyColorName,
    luckyNumber: math.luckyNumber,
    lookupCache: async (key) => store.get(key),
  });

  return {
    status: 200 as const,
    body: {
      subjectName: name,
      dayOfWeek: math.weekdayIndex,
      weekdayKey: math.weekdayKey,
      weekdayName: math.weekdayName,
      age: math.age,
      luckyColor: {
        name: math.luckyColorName,
        alt: math.luckyColorAlt,
        hex: math.luckyColorHex,
      },
      luckyNumber: math.luckyNumber,
      rulesVersion: math.rulesVersion,
      signOffRequired: math.signOffRequired,
      reading: {
        text: reading.text,
        status: reading.status,
        source: reading.source,
        cacheKey: reading.cacheKey,
      },
    },
  };
}
