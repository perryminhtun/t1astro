import ageV1 from "../age.v1.json" with { type: "json" };
import luckyV1 from "../lucky.v1.json" with { type: "json" };

export type RuleLang = "my" | "en" | "zh";

export type LuckyColorName = {
  primary: string;
  alt?: string;
};

export type LuckyDayRule = {
  dow: number;
  enabled: boolean;
  defaultVariant?: string;
  name: Record<RuleLang, string>;
  color: {
    hex: string;
    name: Record<RuleLang, LuckyColorName>;
  };
  numbers: [number, number] | number[];
};

export type LuckyRulesV1 = {
  version: string;
  status: string;
  signOffRequired: boolean;
  source: string;
  selection: {
    number: {
      method: string;
      evenIndex: number;
      oddIndex: number;
    };
  };
  days: Record<string, LuckyDayRule>;
};

export type AgeRulesV1 = {
  version: string;
  method: string;
  timezone: string;
  minYear: number;
  leapDayConvention: string;
};

export const luckyRulesV1 = luckyV1 as LuckyRulesV1;
export const ageRulesV1 = ageV1 as AgeRulesV1;

export const WEEKDAY_KEYS = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
] as const;

export type WeekdayKey = (typeof WEEKDAY_KEYS)[number];
