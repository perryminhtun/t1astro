import type { UiLocale } from "@/i18n/strings";

export type ChatSnippetId =
  | "reading_weekly"
  | "remedy_white"
  | "booking_confirm"
  | "booking_reschedule"
  | "warning_caution"
  | "greeting";

export type ChatSnippet = {
  id: ChatSnippetId;
  /** Category for chip grouping / a11y. */
  category: "readings" | "remedies" | "booking";
  label: Record<UiLocale, string>;
  body: Record<UiLocale, string>;
};

/** Quick phrases — insert into composer only (never auto-send). */
export const CHAT_SNIPPETS: ChatSnippet[] = [
  {
    id: "greeting",
    category: "readings",
    label: {
      my: "နှုတ်ဆက်",
      en: "Greeting",
      zh: "问候",
    },
    body: {
      my: "မင်္ဂလာပါ — ယနေ့ အတွက် အကြံပြုချက် မျှဝေပါမည်။",
      en: "Hello — I will share today’s guidance with you.",
      zh: "您好——我来分享今日建议。",
    },
  },
  {
    id: "reading_weekly",
    category: "readings",
    label: {
      my: "အပတ်စဉ် ဟောစာ",
      en: "Weekly reading",
      zh: "本周解读",
    },
    body: {
      my: "ဤအပတ် reading — အလုပ်အကိုင်အခွင့်အလမ်း ပွင့်သည်။ အသေးစိတ် ဖတ်ကြည့်ပါ။",
      en: "This week’s reading — career opportunities open. Please review the details.",
      zh: "本周运势——事业机会打开。请查看详情。",
    },
  },
  {
    id: "remedy_white",
    category: "remedies",
    label: {
      my: "ယတြာ · ဖြူ",
      en: "Remedy · white",
      zh: "化解 · 白",
    },
    body: {
      my: "ယတြာ — ဗုဒ္ဓဟူးနေ့ ဖြူရောင်အဝတ် ဝတ်ဆင်ပြီး မနက်စာ စောစားပါ။",
      en: "Remedy — wear white on Wednesday and eat breakfast early.",
      zh: "化解建议——周三穿白色衣物，并早点吃早餐。",
    },
  },
  {
    id: "warning_caution",
    category: "remedies",
    label: {
      my: "သတိ",
      en: "Caution",
      zh: "提醒",
    },
    body: {
      my: "သတိ — ငွေချေးငှားခြင်းနှင့် ညဉ့်နက် ဆုံးဖြတ်ချက်ကို ရှောင်ပါ။",
      en: "Caution — avoid lending money and late-night decisions.",
      zh: "提醒——避免借贷和深夜做决定。",
    },
  },
  {
    id: "booking_confirm",
    category: "booking",
    label: {
      my: "Booking အတည်ပြု",
      en: "Confirm booking",
      zh: "确认预约",
    },
    body: {
      my: "Booking အတည်ပြုပြီးပါပြီ။ သတ်မှတ်ချိန်တွင် စောင့်ဆိုင်းပါမည်။",
      en: "Your booking is confirmed. I will be ready at the scheduled time.",
      zh: "预约已确认。我会在约定时间等候。",
    },
  },
  {
    id: "booking_reschedule",
    category: "booking",
    label: {
      my: "အချိန်ပြောင်း",
      en: "Reschedule",
      zh: "改期",
    },
    body: {
      my: "အဆင်မပြေပါက အခြား slot တစ်ခု ရွေးပေးပါ — ပြန်ညှိပေးပါမည်။",
      en: "If that time does not work, pick another slot and I will reschedule.",
      zh: "若时间不便，请另选时段，我会帮您改约。",
    },
  },
];
