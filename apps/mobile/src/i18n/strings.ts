export type UiLocale = "my" | "en" | "zh";

export const UI_LOCALES: readonly UiLocale[] = ["my", "en", "zh"] as const;

type Dict = {
  greeting: (name: string) => string;
  nameLabel: string;
  namePlaceholder: string;
  dobLabel: string;
  day: string;
  month: string;
  year: string;
  expandBirth: string;
  birthTime: string;
  birthCity: string;
  calculate: string;
  resultTitle: string;
  age: string;
  weekday: string;
  luckyColor: string;
  luckyNumber: string;
  reading: string;
  readingStub: (name: string) => string;
  shareCard: string;
  phase2Hook: string;
  profileTitle: string;
  profileHint: string;
  logout: string;
  lang: string;
  validationName: string;
  validationDob: string;
  luckyPending: string;
};

const WEEKDAY: Record<UiLocale, readonly string[]> = {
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

export function weekdayName(locale: UiLocale, dayIndex: number): string {
  return WEEKDAY[locale][dayIndex] ?? WEEKDAY.en[dayIndex] ?? "";
}

export const strings: Record<UiLocale, Dict> = {
  my: {
    greeting: (name) => `မင်္ဂလာပါ ${name || "ဧည့်သည်"}…`,
    nameLabel: "နာမည်",
    namePlaceholder: "နာမည် ထည့်ပါ",
    dobLabel: "မွေးသက္ကရာဇ်",
    day: "DD",
    month: "MM",
    year: "YYYY",
    expandBirth: "မွေးချိန်နှင့် မွေးဖွားရာမြို့ ထည့်ရန်",
    birthTime: "မွေးချိန်",
    birthCity: "မွေးဖွားရာမြို့",
    calculate: "တွက်ပေးပါ",
    resultTitle: "ရလဒ်",
    age: "အသက် (Western)",
    weekday: "နေ့နံ",
    luckyColor: "Lucky Color",
    luckyNumber: "Lucky Number",
    reading: "ဟောစာတမ်း",
    readingStub: (name) =>
      `${name} အတွက် ဟောစာတမ်း (cache stub) — AI reading နောက်မှ ချိတ်မည်။`,
    shareCard: "Share Card",
    phase2Hook: "Phase 2 — subscription / marketplace မကြာမီ",
    profileTitle: "Profile",
    profileHint: "Birth time/city နှင့် mode ကို နောက်မှ ဤနေရာမှ ပြင်မည်။",
    logout: "ထွက်မည်",
    lang: "ဘာသာ",
    validationName: "နာမည် ထည့်ပါ",
    validationDob: "မွေးသက္ကရာဇ် မှန်ကန်အောင် ထည့်ပါ",
    luckyPending: "rule sign-off ပြီးမှ",
  },
  en: {
    greeting: (name) => `Hello ${name || "friend"}…`,
    nameLabel: "Name",
    namePlaceholder: "Your name",
    dobLabel: "Date of birth",
    day: "DD",
    month: "MM",
    year: "YYYY",
    expandBirth: "Add birth time & birth city",
    birthTime: "Birth time",
    birthCity: "Birth city",
    calculate: "Calculate",
    resultTitle: "Result",
    age: "Age (Western)",
    weekday: "Weekday",
    luckyColor: "Lucky Color",
    luckyNumber: "Lucky Number",
    reading: "Reading",
    readingStub: (name) =>
      `Cached reading stub for ${name} — AI reading wires later.`,
    shareCard: "Share Card",
    phase2Hook: "Phase 2 — subscription / marketplace coming soon",
    profileTitle: "Profile",
    profileHint: "Edit birth time/city and mode from here later.",
    logout: "Log out",
    lang: "Language",
    validationName: "Please enter a name",
    validationDob: "Enter a valid date of birth",
    luckyPending: "after rule sign-off",
  },
  zh: {
    greeting: (name) => `你好，${name || "朋友"}…`,
    nameLabel: "姓名",
    namePlaceholder: "输入姓名",
    dobLabel: "出生日期",
    day: "DD",
    month: "MM",
    year: "YYYY",
    expandBirth: "添加出生时间与出生城市",
    birthTime: "出生时间",
    birthCity: "出生城市",
    calculate: "开始计算",
    resultTitle: "结果",
    age: "年龄（西式）",
    weekday: "星期",
    luckyColor: "幸运色",
    luckyNumber: "幸运数字",
    reading: "解读",
    readingStub: (name) => `${name} 的缓存解读占位 — AI 解读稍后接入。`,
    shareCard: "分享卡片",
    phase2Hook: "Phase 2 — 订阅 / 市场即将上线",
    profileTitle: "个人资料",
    profileHint: "稍后可在此编辑出生时间/城市与模式。",
    logout: "退出登录",
    lang: "语言",
    validationName: "请输入姓名",
    validationDob: "请输入有效出生日期",
    luckyPending: "规则确认后",
  },
};
