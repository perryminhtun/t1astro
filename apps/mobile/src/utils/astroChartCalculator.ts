/**
 * Sidereal natal chart for an astrologer client.
 *
 * Rules:
 * - Planet and lagna longitudes are geocentric, true ecliptic of date,
 *   then shifted by the Lahiri (Chitrapaksha) ayanamsa.
 * - Whole-sign houses: the lagna sign is house 1.
 * - Birth clock time defaults to Asia/Yangon, UTC+06:30.
 * - Mahabote uses the Myanmar year from Yan Naing Aye's calendar conversion.
 *   The year changes on the civil day after Thingyan atat, not on 1 January.
 *
 * Planet positions come from astronomy-engine (Don Cross). Rahu and Ketu use
 * the mean lunar node from Meeus, Astronomical Algorithms, truncated series.
 */

import {
  Body,
  Ecliptic,
  GeoVector,
  MakeTime,
  SiderealTime,
  SunPosition,
  e_tilt,
} from "astronomy-engine";

export type ChartLang = "my" | "en" | "zh";

export type AstroChartInput = {
  name: string;
  day: number;
  month: number;
  year: number;
  /** Local clock time, HH:MM or HH:MM:SS. */
  time: string;
  placeName: string;
  lat: number;
  lon: number;
  /** IANA zone or a fixed offset such as UTC+06:30. Empty uses Asia/Yangon. */
  timezone?: string | null;
  lang: ChartLang;
};

export type SignIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export type PlanetId =
  | "sun"
  | "moon"
  | "mars"
  | "mercury"
  | "jupiter"
  | "venus"
  | "saturn"
  | "rahu"
  | "ketu";

export type PlanetPosition = {
  id: PlanetId;
  name: string;
  tropicalLongitude: number;
  siderealLongitude: number;
  signIndex: SignIndex;
  signName: string;
  degreeInSign: number;
  house: number;
  retrograde: boolean;
  /** ဂြိုဟ်စီး: the sign and whole-sign house this planet occupies. */
  ride: string;
  /** ဂြိုဟ်နင်း: the lagna-counted house this planet steps on. */
  step: string;
};

export type LagnaPosition = {
  tropicalLongitude: number;
  siderealLongitude: number;
  signIndex: SignIndex;
  signName: string;
  degreeInSign: number;
  house: 1;
};

export type MahaboteHouseId =
  | "binga"
  | "atun"
  | "thike"
  | "marana"
  | "adipati"
  | "yaza"
  | "puti";

export type MahaboteHouse = {
  id: MahaboteHouseId;
  name: string;
  meaning: string;
  weekdayNumber: number;
  highlighted: boolean;
};

export type MahaboteResult = {
  status: "ready";
  myanmarYear: number;
  remainder: number;
  remainderHouse: string;
  birthWeekdayNumber: number;
  birthWeekdayName: string;
  ownerHouse: string;
  ownerWeekdayNumber: number;
  yangonDay: number;
  yangonMonth: number;
  yangonYear: number;
  houses: MahaboteHouse[];
};

export type MahaboteInput = {
  day: number;
  month: number;
  year: number;
  time: string;
  timezone?: string | null;
};

export type AstroChartResult = {
  input: {
    name: string;
    day: number;
    month: number;
    year: number;
    time: string;
    placeName: string;
    lat: number;
    lon: number;
    timezone: string;
    utcIso: string;
    lang: ChartLang;
  };
  ayanamsa: {
    name: "Lahiri";
    degrees: number;
  };
  summary: {
    weekdayIndex: number;
    weekdayName: string;
    lagnaSummary: string;
    mahaboteSummary: string;
  };
  mahabote: MahaboteResult;
  lagnaAndPlanets: {
    lagna: LagnaPosition;
    planets: PlanetPosition[];
    houses: Array<{
      house: number;
      signIndex: SignIndex;
      signName: string;
      planets: PlanetId[];
    }>;
  };
};

const DEFAULT_TIMEZONE = "Asia/Yangon";
const YANGON_OFFSET_MINUTES = 6 * 60 + 30;

const SIGNS: Record<ChartLang, readonly string[]> = {
  my: [
    "မိဿ",
    "ပြိဿ",
    "မေထုန်",
    "ကရကဋ်",
    "သိဟ်",
    "ကန်",
    "တူ",
    "ဗြိစ္ဆာ",
    "ဓနု",
    "မကာရ",
    "ကုံ",
    "မိန်",
  ],
  en: [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
  ],
  zh: [
    "白羊",
    "金牛",
    "双子",
    "巨蟹",
    "狮子",
    "处女",
    "天秤",
    "天蝎",
    "射手",
    "摩羯",
    "水瓶",
    "双鱼",
  ],
};

const WEEKDAYS: Record<ChartLang, readonly string[]> = {
  my: [
    "တနင်္ဂနွေ",
    "တနင်္လာ",
    "အင်္ဂါ",
    "ဗုဒ္ဓဟူး",
    "ကြာသပတေး",
    "သောကြာ",
    "စနေ",
  ],
  en: [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  zh: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
};

const PLANET_NAMES: Record<ChartLang, Record<PlanetId, string>> = {
  my: {
    sun: "တနင်္ဂနွေ",
    moon: "တနင်္လာ",
    mars: "အင်္ဂါ",
    mercury: "ဗုဒ္ဓဟူး",
    jupiter: "ကြာသပတေး",
    venus: "သောကြာ",
    saturn: "စနေ",
    rahu: "ရာဟု",
    ketu: "ကိတ်",
  },
  en: {
    sun: "Sun",
    moon: "Moon",
    mars: "Mars",
    mercury: "Mercury",
    jupiter: "Jupiter",
    venus: "Venus",
    saturn: "Saturn",
    rahu: "Rahu",
    ketu: "Ketu",
  },
  zh: {
    sun: "太阳",
    moon: "月亮",
    mars: "火星",
    mercury: "水星",
    jupiter: "木星",
    venus: "金星",
    saturn: "土星",
    rahu: "罗睺",
    ketu: "计都",
  },
};

/** House order used when assigning weekday numbers. */
const MAHABOTE_HOUSES: ReadonlyArray<{
  id: MahaboteHouseId;
  name: string;
  meaning: string;
}> = [
  { id: "binga", name: "ဘင်္ဂ", meaning: "ပျက်စီးခြင်း" },
  { id: "atun", name: "အထွန်း", meaning: "တိုးတက်ခြင်း" },
  { id: "thike", name: "သိုက်", meaning: "ဥစ္စာ" },
  { id: "marana", name: "မရဏ", meaning: "ဆုံးရှုံးခြင်း" },
  { id: "adipati", name: "အဓိပတိ", meaning: "အကြီးအကဲ" },
  { id: "yaza", name: "ရာဇ", meaning: "ဂုဏ်အသရေ" },
  { id: "puti", name: "ပုတိ", meaning: "အညစ်အကြေး" },
];

/** Remainder of the Myanmar year selects the house where numbering starts. */
const REMAINDER_HOUSE_INDEX: Record<number, number> = {
  1: 0,
  2: 1,
  3: 2,
  4: 3,
  5: 4,
  6: 5,
  0: 6,
};

/** Weekday numbers placed in house order, starting at the remainder house. */
const MAHABOTE_WEEKDAY_NUMBERS = [1, 2, 3, 4, 5, 6, 0] as const;

/**
 * Myanmar solar year and epoch from Yan Naing Aye,
 * "Algorithm, Program and Calculation of Myanmar Calendar" (2013),
 * implemented in mmcal j2m: my = floor((jdn - 0.5 - MO) / SY).
 * The new Myanmar year begins on the civil day after the atat day.
 */
const MYANMAR_SOLAR_YEAR = 1577917828 / 4320000;
const MYANMAR_EPOCH_JD = 1954168.050623;

const BODY_BY_PLANET: Record<
  Exclude<PlanetId, "rahu" | "ketu" | "sun">,
  Body
> = {
  moon: Body.Moon,
  mars: Body.Mars,
  mercury: Body.Mercury,
  jupiter: Body.Jupiter,
  venus: Body.Venus,
  saturn: Body.Saturn,
};

/**
 * Myanmar year for a Gregorian civil date.
 * Source: Yan Naing Aye, mmcal `j2m` (Cool Emerald, 2013).
 */
export function myanmarYearFromGregorianDate(year: number, month: number, day: number): number {
  const jdn = gregorianJulianDay(year, month, day);
  return Math.floor((jdn - 0.5 - MYANMAR_EPOCH_JD) / MYANMAR_SOLAR_YEAR);
}

/**
 * Mahabote houses for one birth.
 * Myanmar year and weekday are taken from the birth instant in Asia/Yangon.
 */
export function calculateMahabote(input: MahaboteInput): MahaboteResult {
  assertDate(input.year, input.month, input.day);
  const clock = parseClock(input.time);
  const timezone = (input.timezone ?? "").trim() || DEFAULT_TIMEZONE;
  const utc = zonedLocalToUtc(
    input.year,
    input.month,
    input.day,
    clock.hour,
    clock.minute,
    clock.second,
    timezone,
  );
  const yangon = yangonCivilFromUtc(utc);
  const myanmarYear = myanmarYearFromGregorianDate(yangon.year, yangon.month, yangon.day);
  const remainder = myanmarYear % 7;
  const startIndex = REMAINDER_HOUSE_INDEX[remainder];
  if (startIndex == null) throw new Error("mahabote_remainder_invalid");

  const weekdayIndex = weekdayOfLocalDate(yangon.year, yangon.month, yangon.day);
  const birthWeekdayNumber = weekdayIndex === 6 ? 0 : weekdayIndex + 1;
  const assigned = new Array<number>(7);
  for (let step = 0; step < 7; step += 1) {
    assigned[(startIndex + step) % 7] = MAHABOTE_WEEKDAY_NUMBERS[step] ?? 0;
  }

  const houses = MAHABOTE_HOUSES.map((house, index) => {
    const weekdayNumber = assigned[index] ?? 0;
    return {
      id: house.id,
      name: house.name,
      meaning: house.meaning,
      weekdayNumber,
      highlighted: weekdayNumber === birthWeekdayNumber,
    };
  });
  const owner = houses.find((house) => house.highlighted);
  if (!owner) throw new Error("mahabote_house_missing");

  return {
    status: "ready",
    myanmarYear,
    remainder,
    remainderHouse: MAHABOTE_HOUSES[startIndex]?.name ?? "",
    birthWeekdayNumber,
    birthWeekdayName: WEEKDAYS.my[weekdayIndex] ?? "",
    ownerHouse: owner.name,
    ownerWeekdayNumber: owner.weekdayNumber,
    yangonDay: yangon.day,
    yangonMonth: yangon.month,
    yangonYear: yangon.year,
    houses,
  };
}

export function calculateAstroChart(input: AstroChartInput): AstroChartResult {
  const lang = input.lang === "en" || input.lang === "zh" ? input.lang : "my";
  const name = input.name.trim();
  if (!name) throw new Error("name_required");
  assertDate(input.year, input.month, input.day);
  const clock = parseClock(input.time);
  if (!Number.isFinite(input.lat) || input.lat < -90 || input.lat > 90) {
    throw new Error("coordinates_invalid");
  }
  if (!Number.isFinite(input.lon) || input.lon < -180 || input.lon > 180) {
    throw new Error("coordinates_invalid");
  }
  const placeName = input.placeName.trim();
  if (!placeName) throw new Error("birth_place_required");

  const timezone = (input.timezone ?? "").trim() || DEFAULT_TIMEZONE;
  const utc = zonedLocalToUtc(
    input.year,
    input.month,
    input.day,
    clock.hour,
    clock.minute,
    clock.second,
    timezone,
  );
  const time = MakeTime(utc);
  const ayanamsa = lahiriAyanamsaDegrees(time.tt, e_tilt(time).dpsi);

  const lagnaTropical = tropicalAscendant(time, input.lat, input.lon);
  const lagnaSidereal = normalizeDegrees(lagnaTropical - ayanamsa);
  const lagnaSign = signIndex(lagnaSidereal);
  const lagna: LagnaPosition = {
    tropicalLongitude: lagnaTropical,
    siderealLongitude: lagnaSidereal,
    signIndex: lagnaSign,
    signName: SIGNS[lang][lagnaSign],
    degreeInSign: lagnaSidereal - lagnaSign * 30,
    house: 1,
  };

  const planets = planetIds().map((id) =>
    planetPosition(id, time, ayanamsa, lagnaSign, lang),
  );

  const houses = Array.from({ length: 12 }, (_, index) => {
    const sign = ((lagnaSign + index) % 12) as SignIndex;
    return {
      house: index + 1,
      signIndex: sign,
      signName: SIGNS[lang][sign],
      planets: planets.filter((planet) => planet.house === index + 1).map((planet) => planet.id),
    };
  });

  const weekdayIndex = weekdayOfLocalDate(input.year, input.month, input.day);
  const weekdayName = WEEKDAYS[lang][weekdayIndex] ?? "";
  const mahabote = calculateMahabote({
    day: input.day,
    month: input.month,
    year: input.year,
    time: formatClock(clock),
    timezone,
  });
  const mahaboteSummary = `${mahabote.ownerHouse} · ${mahabote.ownerWeekdayNumber}`;
  const lagnaSummary = `${lagna.signName} ${formatDegree(lagna.degreeInSign)}`;

  return {
    input: {
      name,
      day: input.day,
      month: input.month,
      year: input.year,
      time: formatClock(clock),
      placeName,
      lat: input.lat,
      lon: input.lon,
      timezone,
      utcIso: utc.toISOString(),
      lang,
    },
    ayanamsa: { name: "Lahiri", degrees: ayanamsa },
    summary: {
      weekdayIndex,
      weekdayName,
      lagnaSummary,
      mahaboteSummary,
    },
    mahabote,
    lagnaAndPlanets: { lagna, planets, houses },
  };
}

function planetIds(): PlanetId[] {
  return ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"];
}

function planetPosition(
  id: PlanetId,
  time: ReturnType<typeof MakeTime>,
  ayanamsa: number,
  lagnaSign: SignIndex,
  lang: ChartLang,
): PlanetPosition {
  const tropical = tropicalLongitude(id, time);
  const later = tropicalLongitude(id, time.AddDays(1 / 24));
  const sidereal = normalizeDegrees(tropical - ayanamsa);
  const sign = signIndex(sidereal);
  const house = ((sign - lagnaSign + 12) % 12) + 1;
  const name = PLANET_NAMES[lang][id];
  const signName = SIGNS[lang][sign];
  return {
    id,
    name,
    tropicalLongitude: tropical,
    siderealLongitude: sidereal,
    signIndex: sign,
    signName,
    degreeInSign: sidereal - sign * 30,
    house,
    retrograde: id === "rahu" || id === "ketu" ? true : signedDelta(later, tropical) < 0,
    ride: rideText(lang, name, signName, house),
    step: stepText(lang, name, house),
  };
}

function tropicalLongitude(id: PlanetId, time: ReturnType<typeof MakeTime>): number {
  if (id === "sun") return normalizeDegrees(SunPosition(time).elon);
  if (id === "rahu" || id === "ketu") {
    const rahu = meanRahuTropical(time.tt);
    return id === "rahu" ? rahu : normalizeDegrees(rahu + 180);
  }
  const body = BODY_BY_PLANET[id];
  return normalizeDegrees(Ecliptic(GeoVector(body, time, true)).elon);
}

/**
 * Mean Lahiri ayanamsa: 23°51'25.53" at J2000.0 plus IAU 1976 precession,
 * then nutation in longitude so the result matches true-of-date positions.
 * Anchor: Indian Astronomical Ephemeris mean Lahiri at J2000.0.
 */
export function lahiriAyanamsaDegrees(ttDaysFromJ2000: number, nutationArcsec: number): number {
  const t = ttDaysFromJ2000 / 36525;
  const mean = 23.85709167 + (5029.0966 * t + 1.11113 * t * t - 0.000006 * t * t * t) / 3600;
  return mean + nutationArcsec / 3600;
}

function tropicalAscendant(
  time: ReturnType<typeof MakeTime>,
  lat: number,
  lon: number,
): number {
  const gastHours = SiderealTime(time);
  const ramc = normalizeDegrees(gastHours * 15 + lon);
  const eps = e_tilt(time).tobl;
  const ramcRad = degToRad(ramc);
  const latRad = degToRad(lat);
  const epsRad = degToRad(eps);
  const y = Math.cos(ramcRad);
  const x = -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  return normalizeDegrees(radToDeg(Math.atan2(y, x)));
}

/** Mean lunar ascending node, tropical, Meeus truncated series. */
function meanRahuTropical(ttDaysFromJ2000: number): number {
  const t = ttDaysFromJ2000 / 36525;
  const omega =
    125.04452 -
    1934.136261 * t +
    0.0020708 * t * t +
    (t * t * t) / 450000;
  return normalizeDegrees(omega);
}

function zonedLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timezone: string,
): Date {
  const offset = offsetMinutes(timezone, year, month, day, hour, minute, second);
  return new Date(Date.UTC(year, month - 1, day, hour, minute, second) - offset * 60_000);
}

function offsetMinutes(
  timezone: string,
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): number {
  const fixed = parseFixedOffset(timezone);
  if (fixed != null) return fixed;
  if (timezone === "Asia/Yangon" || timezone === "Asia/Rangoon") {
    return YANGON_OFFSET_MINUTES;
  }
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, second);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(new Date(utcGuess)).map((part) => [part.type, part.value]),
  );
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return Math.round((asUtc - utcGuess) / 60_000);
}

function parseFixedOffset(timezone: string): number | null {
  const match = timezone
    .trim()
    .match(/^(?:UTC|GMT)?\s*([+-])(\d{1,2})(?::?(\d{2}))?$/i);
  if (!match) return null;
  const sign = match[1] === "-" ? -1 : 1;
  const hours = Number(match[2]);
  const minutes = Number(match[3] ?? "0");
  if (hours > 14 || minutes > 59) return null;
  return sign * (hours * 60 + minutes);
}

function parseClock(value: string): { hour: number; minute: number; second: number } {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) throw new Error("birth_time_required");
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3] ?? "0");
  if (hour > 23 || minute > 59 || second > 59) throw new Error("birth_time_required");
  return { hour, minute, second };
}

function formatClock(clock: { hour: number; minute: number; second: number }): string {
  const hh = String(clock.hour).padStart(2, "0");
  const mm = String(clock.minute).padStart(2, "0");
  if (clock.second === 0) return `${hh}:${mm}`;
  return `${hh}:${mm}:${String(clock.second).padStart(2, "0")}`;
}

function assertDate(year: number, month: number, day: number) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    throw new Error("invalid_dob");
  }
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    throw new Error("invalid_dob");
  }
}

/** 0 = Sunday … 6 = Saturday, from the civil birth date. */
function weekdayOfLocalDate(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Gregorian calendar date to Julian day number. Same formula as mmcal `w2j`. */
function gregorianJulianDay(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

/** Civil date in Asia/Yangon, UTC+06:30, from a UTC instant. */
function yangonCivilFromUtc(utc: Date): { year: number; month: number; day: number } {
  const shifted = new Date(utc.getTime() + YANGON_OFFSET_MINUTES * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

function signIndex(longitude: number): SignIndex {
  return (Math.floor(normalizeDegrees(longitude) / 30) % 12) as SignIndex;
}

function normalizeDegrees(value: number): number {
  const wrapped = value % 360;
  return wrapped < 0 ? wrapped + 360 : wrapped;
}

function signedDelta(later: number, earlier: number): number {
  let delta = later - earlier;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return delta;
}

function formatDegree(value: number): string {
  const deg = Math.floor(value);
  const min = Math.floor((value - deg) * 60);
  return `${deg}°${String(min).padStart(2, "0")}′`;
}

function rideText(lang: ChartLang, planet: string, sign: string, house: number): string {
  if (lang === "en") return `${planet} rides ${sign}, house ${house}.`;
  if (lang === "zh") return `${planet} 落在 ${sign}，第 ${house} 宫。`;
  return `${planet} သည် ${sign} ရာသီ၊ အိမ် ${house} ကို စီးသည်။`;
}

function stepText(lang: ChartLang, planet: string, house: number): string {
  if (lang === "en") return `${planet} steps on house ${house} from the lagna.`;
  if (lang === "zh") return `${planet} 从命宫起第 ${house} 宫。`;
  return `${planet} သည် လဂ်မှ အိမ် ${house} ကို နင်းသည်။`;
}

function degToRad(value: number): number {
  return (value * Math.PI) / 180;
}

function radToDeg(value: number): number {
  return (value * 180) / Math.PI;
}
