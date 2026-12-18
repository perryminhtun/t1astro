export type LocaleKey = "my" | "en" | "zh";

export const localesRegistry = {
  defaultLocale: "my" as const,
  locales: [
    { key: "my" as const, name: "မြန်မာ", aliases: [] as string[] },
    { key: "en" as const, name: "English", aliases: [] as string[] },
    {
      key: "zh" as const,
      name: "简体中文",
      aliases: ["zh-CN", "zh-Hans"],
    },
  ],
  notes: "zh-TW can be added later without renaming existing keys. Mirror: locales.json",
};

export function listLocaleKeys(): LocaleKey[] {
  return localesRegistry.locales.map((l) => l.key);
}
