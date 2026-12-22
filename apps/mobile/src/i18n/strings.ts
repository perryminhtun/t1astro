export type UiLocale = "my" | "en" | "zh";

export const UI_LOCALES: readonly UiLocale[] = ["my", "en", "zh"] as const;

/** Visible top-right switcher labels. Locale codes stay my / en / zh. */
export function localeSwitchLabel(code: UiLocale): string {
  if (code === "zh") return "中文";
  return code.toUpperCase();
}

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
  validationDobImpossible: string;
  validationDobFuture: string;
  luckyPending: string;
  rulesPending: string;
  // Phase 2 marketplace + bottom nav
  navCalculator: string;
  navMarketplace: string;
  navProfile: string;
  marketplaceTitle: string;
  marketplaceSubtitle: string;
  categoryAll: string;
  categoryLove: string;
  categoryCareer: string;
  categoryEducation: string;
  categoryRemedies: string;
  categoryHealth: string;
  categoryFamily: string;
  badgeVerified: string;
  badgeFeatured: string;
  badgeBoosted: string;
  specialties: string;
  experience: string;
  yearsExperience: (n: number) => string;
  languages: string;
  languageLabel: (code: "my" | "en" | "zh") => string;
  perSession: string;
  ctaChat: string;
  ctaBook: string;
  emptyDirectory: string;
  chatStub: string;
  bookStub: string;
  phase2HubTitle: string;
  phase2HubSubtitle: string;
  openMarketplace: string;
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
    greeting: (name) => {
      const real = name.trim();
      return real ? `မင်္ဂလာပါ ${real}…` : "မင်္ဂလာပါ";
    },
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
      `${name} အတွက် ဟောစာတမ်း — နေ့နံနှင့် မွေးသက္ကရာဇ်အရ သင့်လျော်သော အကြံပြုချက်များကို ဤနေရာတွင် ဖော်ပြပါမည်။`,
    shareCard: "Share Card",
    phase2Hook: "ဗေဒင်ဆရာများ ကြည့်ရန် →",
    profileTitle: "Profile",
    profileHint: "Birth time/city နှင့် mode ကို နောက်မှ ဤနေရာမှ ပြင်မည်။",
    logout: "ထွက်မည်",
    lang: "ဘာသာ",
    validationName: "နာမည် ထည့်ပါ",
    validationDob: "မွေးသက္ကရာဇ် မှန်ကန်အောင် ထည့်ပါ",
    validationDobImpossible: "ရက် သို့မဟုတ် လ မမှန်ကန်ပါ။ ပြက္ခဒိန်တွင် မရှိသော ရက်ကို လက်မခံပါ။",
    validationDobFuture: "မွေးသက္ကရာဇ်သည် အနာဂတ် ရက်စွဲ မဖြစ်ရပါ။",
    luckyPending: "မကြာမီ",
    rulesPending: "ကံကောင်းအရောင်နှင့် ဂဏန်း စည်းမျဉ်းကို ဗေဒင်ဆရာ အတည်ပြုရန် ကျန်သေးသည်။",
    navCalculator: "တွက်ချက်",
    navMarketplace: "ဆရာများ",
    navProfile: "ပရိုဖိုင်",
    marketplaceTitle: "ဗေဒင်ဆရာများ",
    marketplaceSubtitle: "အတည်ပြုပြီးသော ဆရာများသာ — Chat / Book",
    categoryAll: "အားလုံး",
    categoryLove: "အချစ်",
    categoryCareer: "အလုပ်အကိုင်",
    categoryEducation: "ပညာရေး",
    categoryRemedies: "ယတြာ",
    categoryHealth: "ကျန်းမာရေး",
    categoryFamily: "မိသားစု",
    badgeVerified: "အတည်ပြုပြီး",
    badgeFeatured: "အထူးဖော်ပြ",
    badgeBoosted: "မြှင့်တင်",
    specialties: "အထူးပြု",
    experience: "အတွေ့အကြုံ",
    yearsExperience: (n) => `${n} နှစ်`,
    languages: "ဘာသာစကား",
    languageLabel: (code) =>
      code === "my" ? "မြန်မာ" : code === "en" ? "English" : "中文",
    perSession: "/ session",
    ctaChat: "Chat",
    ctaBook: "Book",
    emptyDirectory: "ဤအမျိုးအစားတွင် ဆရာ မရှိသေးပါ။",
    chatStub: "Chat ကို မကြာမီ ဖွင့်ပေးပါမည်",
    bookStub: "Booking ကို မကြာမီ ဖွင့်ပေးပါမည်",
    phase2HubTitle: "ဈေးကွက် ဝန်ဆောင်မှုများ",
    phase2HubSubtitle: "Subscription၊ ဈေးကွက်၊ Chat နှင့် Booking အတွက် အဝင်။",
    openMarketplace: "ဗေဒင်ဆရာ ဈေးကွက် ဖွင့်ရန်",
  },
  en: {
    greeting: (name) => {
      const real = name.trim();
      return real ? `Hello ${real}…` : "Hello";
    },
    nameLabel: "Name",
    namePlaceholder: "Enter name",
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
      `A personalized reading for ${name} will appear here based on weekday and birth details.`,
    shareCard: "Share Card",
    phase2Hook: "Browse astrologer marketplace →",
    profileTitle: "Profile",
    profileHint: "Edit birth time/city and mode from here later.",
    logout: "Log out",
    lang: "Language",
    validationName: "Please enter a name",
    validationDob: "Enter a valid date of birth",
    validationDobImpossible: "That day or month is not a real calendar date.",
    validationDobFuture: "Date of birth cannot be in the future.",
    luckyPending: "Coming soon",
    rulesPending: "Lucky color and number rules still need astrologer sign-off.",
    navCalculator: "Calculator",
    navMarketplace: "Marketplace",
    navProfile: "Profile",
    marketplaceTitle: "Astrologer Marketplace",
    marketplaceSubtitle: "Approved astrologers only — Chat / Book",
    categoryAll: "All",
    categoryLove: "Love",
    categoryCareer: "Career",
    categoryEducation: "Education",
    categoryRemedies: "Remedies",
    categoryHealth: "Health",
    categoryFamily: "Family",
    badgeVerified: "Verified",
    badgeFeatured: "Featured",
    badgeBoosted: "Boosted",
    specialties: "Specialties",
    experience: "Experience",
    yearsExperience: (n) => `${n} years`,
    languages: "Languages",
    languageLabel: (code) =>
      code === "my" ? "Myanmar" : code === "en" ? "English" : "中文",
    perSession: "/ session",
    ctaChat: "Chat",
    ctaBook: "Book",
    emptyDirectory: "No astrologers in this category yet.",
    chatStub: "Chat will open here soon",
    bookStub: "Booking will open here soon",
    phase2HubTitle: "Marketplace services",
    phase2HubSubtitle: "Entry for subscription, marketplace, chat & booking.",
    openMarketplace: "Open astrologer marketplace",
  },
  zh: {
    greeting: (name) => {
      const real = name.trim();
      return real ? `你好，${real}…` : "你好";
    },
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
    readingStub: (name) =>
      `${name} 的专属解读将根据星期与出生信息显示在此处。`,
    shareCard: "分享卡片",
    phase2Hook: "浏览占星师市场 →",
    profileTitle: "个人资料",
    profileHint: "稍后可在此编辑出生时间/城市与模式。",
    logout: "退出登录",
    lang: "语言",
    validationName: "请输入姓名",
    validationDob: "请输入有效出生日期",
    validationDobImpossible: "日或月不是有效的日历日期。",
    validationDobFuture: "出生日期不能是未来的日期。",
    luckyPending: "即将推出",
    rulesPending: "幸运色与幸运数字规则仍待占星师确认。",
    navCalculator: "速算",
    navMarketplace: "市场",
    navProfile: "资料",
    marketplaceTitle: "占星师市场",
    marketplaceSubtitle: "仅显示已认证占星师 — 聊天 / 预约",
    categoryAll: "全部",
    categoryLove: "爱情",
    categoryCareer: "事业",
    categoryEducation: "学业",
    categoryRemedies: "化解",
    categoryHealth: "健康",
    categoryFamily: "家庭",
    badgeVerified: "已认证",
    badgeFeatured: "精选",
    badgeBoosted: "推广",
    specialties: "擅长",
    experience: "经验",
    yearsExperience: (n) => `${n} 年`,
    languages: "语言",
    languageLabel: (code) =>
      code === "my" ? "缅甸语" : code === "en" ? "英语" : "中文",
    perSession: "/ 次咨询",
    ctaChat: "聊天",
    ctaBook: "预约",
    emptyDirectory: "该分类暂无占星师。",
    chatStub: "聊天即将开放",
    bookStub: "预约即将开放",
    phase2HubTitle: "市场服务",
    phase2HubSubtitle: "订阅、市场、聊天与预约入口。",
    openMarketplace: "打开占星师市场",
  },
};
