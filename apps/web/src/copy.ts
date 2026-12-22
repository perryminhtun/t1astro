export type LandingLocale = "my" | "en";

export const LANDING_LOCALES: readonly LandingLocale[] = ["my", "en"];

export type LandingCopy = {
  htmlLang: string;
  documentTitle: string;
  skipToContent: string;
  brand: string;
  langLabel: string;
  langMy: string;
  langEn: string;
  kicker: string;
  headline: string;
  lead: string;
  usersTitle: string;
  usersBody: string;
  astrologersTitle: string;
  astrologersBody: string;
  privacyTitle: string;
  privacyBody: string;
  supportLabel: string;
  footerNote: string;
};

export const landingCopy: Record<LandingLocale, LandingCopy> = {
  my: {
    htmlLang: "my",
    documentTitle: "T1 Astro — မြန်မာဗေဒင် အက်ပ်",
    skipToContent: "အကြောင်းအရာသို့ သွားရန်",
    brand: "T1 Astro",
    langLabel: "ဘာသာစကား",
    langMy: "မြန်မာ",
    langEn: "English",
    kicker: "မြန်မာဗေဒင်",
    headline: "T1 Astro သည် မြန်မာဗေဒင် အက်ပ် ဖြစ်သည်",
    lead: "ဇာတာတွက်ချက်ခြင်း၊ ဖတ်ရှုခြင်းနှင့် ဗေဒင်ဆရာ ဈေးကွက်ကို T1 Astro မိုဘိုင်းအက်ပ်တွင် အသုံးပြုပါ။ ဤဝက်ဘ်ဆိုက်တွင် အသုံးပြုသူ တွက်စက် မပါဝင်ပါ။",
    usersTitle: "အသုံးပြုသူများ",
    usersBody:
      "ပုံမှန်အသုံးပြုသူများသည် ဖုန်းရှိ T1 Astro မိုဘိုင်းအက်ပ်ကို အသုံးပြုရပါမည်။ ဤဆိုက်သည် မိတ်ဆက်စာမျက်နှာဖြစ်ပြီး ဝက်ဘ်ပေါ်တွင် ဇာတာတွက်စက် မဖွင့်ထားပါ။",
    astrologersTitle: "ဗေဒင်ဆရာများ",
    astrologersBody:
      "ဗေဒင်ဆရာများအတွက် ဝက်ဘ်အသုံးပြုခွင့်ကို ဤဆိုက် (astro.t1system.uk) မှတစ်ဆင့် ပေးမည်။ ဤစာမျက်နှာတွင် အကောင့်ဝင်ရန် မရှိသေးပါ။",
    privacyTitle: "ကိုယ်ရေးအချက်အလက်",
    privacyBody:
      "ဤမိတ်ဆက်စာမျက်နှာသည် အကောင့်မလိုအပ်ပါ။ ဤစာမျက်နှာမှ ဇာတာ၊ ငွေကြေး သို့မဟုတ် ဗေဒင်ဆရာစာရင်းကို မစုဆောင်း၊ မပြသပါ။ ပံ့ပိုးမှုအတွက် အောက်ပါအီးမေးလ်သို့ ဆက်သွယ်ပါ။",
    supportLabel: "ပံ့ပိုးမှု",
    footerNote: "T1 Astro · မြန်မာဗေဒင် အက်ပ်",
  },
  en: {
    htmlLang: "en",
    documentTitle: "T1 Astro — Burmese astrology app",
    skipToContent: "Skip to content",
    brand: "T1 Astro",
    langLabel: "Language",
    langMy: "မြန်မာ",
    langEn: "English",
    kicker: "Burmese astrology",
    headline: "T1 Astro is the Burmese astrology app",
    lead: "Use the T1 Astro mobile app for birth-chart readings, calculations, and the astrologer marketplace. This website does not include a user calculator.",
    usersTitle: "For users",
    usersBody:
      "Everyday users should use the T1 Astro mobile app on a phone. This site is a public landing page and does not open a birth-chart calculator on the web.",
    astrologersTitle: "For astrologers",
    astrologersBody:
      "Astrologer web access will come through this site (astro.t1system.uk). This page does not offer sign-in.",
    privacyTitle: "Privacy",
    privacyBody:
      "This landing page does not require an account. It does not collect or show birth-chart details, money figures, or an astrologer directory. For support, email the address below.",
    supportLabel: "Support",
    footerNote: "T1 Astro · Burmese astrology app",
  },
};

export const SUPPORT_EMAIL = "support@t1system.uk";
