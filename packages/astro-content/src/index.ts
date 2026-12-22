import fallbackEn from "../fallback.en.json" with { type: "json" };
import fallbackMy from "../fallback.my.json" with { type: "json" };
import fallbackZh from "../fallback.zh.json" with { type: "json" };

export type FallbackLang = "my" | "en" | "zh";

export type FallbackFile = {
  version: string;
  language: FallbackLang;
  signOffRequired: boolean;
  source: string;
  weekdays: Record<string, string>;
};

export const fallbackByLang: Record<FallbackLang, FallbackFile> = {
  my: fallbackMy as FallbackFile,
  en: fallbackEn as FallbackFile,
  zh: fallbackZh as FallbackFile,
};

export function fallbackReadingTemplate(
  lang: FallbackLang,
  dayOfWeek: number,
): string {
  const file = fallbackByLang[lang] ?? fallbackByLang.my;
  return file.weekdays[String(dayOfWeek)] ?? file.weekdays["0"] ?? "";
}
