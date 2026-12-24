import type { UiLocale } from "./strings";

export type SubscriptionCopy = {
  registerAsAstrologer: string;
  registerSignInHint: string;
  planBadgeFree: string;
  planBadgePremium: string;
  upgradeCta: string;
  resultUpgradeCta: string;
  subscriptionTitle: string;
  subscriptionSubtitle: string;
  monthlyPlan: string;
  yearlyPlan: string;
  monthlyPrice: string;
  yearlyPrice: string;
  freePlan: string;
  paidPlan: string;
  freeFeatures: string[];
  paidFeatures: string[];
  bookingSeparateNote: string;
  pendingNote: string;
  paymentTitle: string;
  paymentMethods: string;
  paymentMethodLabel: string;
  accountNameLabel: string;
  walletLabel: string;
  temporaryNote: string;
  noQrNote: string;
  transactionId: string;
  slipUpload: string;
  slipHint: string;
  submit: string;
  submitting: string;
  submitted: string;
  validationError: string;
  back: string;
};

export const subscriptionStrings: Record<UiLocale, SubscriptionCopy> = {
  my: {
    registerAsAstrologer: "ဗေဒင်ဆရာအဖြစ် လျှောက်ထားရန် / Register as Astrologer",
    registerSignInHint:
      "ဗေဒင်ဆရာအဖြစ် လျှောက်ထားရန် အရင် ဝင်ရောက်ပါ။ တင်သွင်းပြီးနောက် Admin အတည်ပြုမှ dashboard ပွင့်ပါမည်။",
    planBadgeFree: "Free",
    planBadgePremium: "Premium",
    upgradeCta: "Premium သို့ အဆင့်မြှင့်မည် (Upgrade)",
    resultUpgradeCta:
      "အပတ်စဉ်/လစဉ် ဟောစာတမ်းနှင့် ယတြာ အပြည့်အစုံ ကြည့်ရန် → Upgrade",
    subscriptionTitle: "Premium",
    subscriptionSubtitle: "လစဉ် သို့မဟုတ် နှစ်စဉ် အစီအစဉ်သာ ရှိသည်။",
    monthlyPlan: "Monthly",
    yearlyPlan: "Yearly",
    monthlyPrice: "1000 MMK",
    yearlyPrice: "10000 MMK",
    freePlan: "Free",
    paidPlan: "Paid",
    freeFeatures: [
      "မွေးသက္ကရာဇ် တွက်ချက်မှု၊ အသက်၊ နေ့နံ",
      "Lucky Color / Lucky Number",
      "အခြေခံ ဟောစာတမ်း",
    ],
    paidFeatures: [
      "လစဉ် / နှစ်စဉ် ဟောစာတမ်းနှင့် ယတြာ အပြည့်အစုံ",
      "ပရိုဖိုင် သိမ်းဆည်းမှု ပိုမို",
      "ကြော်ငြာမဲ့ အသုံးပြုမှု",
    ],
    bookingSeparateNote:
      "Subscription သည် ၁:၁ ဗေဒင်ဆရာ booking ကြေးနှင့် သီးခြား ဖြစ်သည်။ Booking တိုင်း သီးခြား ပေးရပါမည်။",
    pendingNote:
      "ငွေပေးချေမှု စိစစ်ရန် တင်ထားသည်။ Admin အတည်မပြုမချင်း Premium မဖြစ်သေးပါ။",
    paymentTitle: "ငွေပေးချေရန်",
    paymentMethods: "KBZPay / WavePay / AYAPay / MMQR",
    paymentMethodLabel: "ငွေပေးချေနည်း",
    accountNameLabel: "အကောင့်နာမည်",
    walletLabel: "T1 Astro လက်ခံမည့် ဖုန်းနံပါတ်",
    temporaryNote:
      "ယာယီ T1 Astro လက်ခံအကောင့် ဖြစ်သည်။ KBZPay၊ WavePay၊ AYAPay၊ MMQR အားလုံး ဤနံပါတ်သို့ ပေးပါ။",
    noQrNote:
      "တရားဝင် QR ပုံ မရှိသေးပါ။ အတု QR မထုတ်ပါ။ အထက်ပါ နံပါတ်ကိုသာ အသုံးပြုပါ။",
    transactionId: "Transaction ID",
    slipUpload: "ငွေပေးချေမှု slip ပုံ",
    slipHint: "Slip ပုံ တင်ရန် နှိပ်ပါ",
    submit: "တင်သွင်းမည်",
    submitting: "တင်နေသည်…",
    submitted: "တင်ပြီးပါပြီ။ စိစစ်ချက်ကို စောင့်ပါ။",
    validationError: "Plan၊ transaction ID နှင့် slip ပုံ လိုအပ်သည်။",
    back: "နောက်သို့",
  },
  en: {
    registerAsAstrologer: "ဗေဒင်ဆရာအဖြစ် လျှောက်ထားရန် / Register as Astrologer",
    registerSignInHint:
      "Sign in first to register as an astrologer. The dashboard stays locked until an admin approves.",
    planBadgeFree: "Free",
    planBadgePremium: "Premium",
    upgradeCta: "Premium သို့ အဆင့်မြှင့်မည် (Upgrade)",
    resultUpgradeCta:
      "အပတ်စဉ်/လစဉ် ဟောစာတမ်းနှင့် ယတြာ အပြည့်အစုံ ကြည့်ရန် → Upgrade",
    subscriptionTitle: "Premium",
    subscriptionSubtitle: "Monthly and Yearly plans only.",
    monthlyPlan: "Monthly",
    yearlyPlan: "Yearly",
    monthlyPrice: "1000 MMK",
    yearlyPrice: "10000 MMK",
    freePlan: "Free",
    paidPlan: "Paid",
    freeFeatures: [
      "Date-of-birth calculator, age, and weekday",
      "Lucky Color / Lucky Number",
      "Basic reading",
    ],
    paidFeatures: [
      "Full monthly and yearly readings and remedies",
      "More saved profiles",
      "Ad-free use",
    ],
    bookingSeparateNote:
      "Subscription is separate from 1-on-1 astrologer booking fees. Each booking is paid on its own.",
    pendingNote:
      "Payment submitted for verification. You stay Free until an admin verifies it.",
    paymentTitle: "Payment",
    paymentMethods: "KBZPay / WavePay / AYAPay / MMQR",
    paymentMethodLabel: "Payment method",
    accountNameLabel: "Account name",
    walletLabel: "T1 Astro receiving number",
    temporaryNote:
      "Temporary T1 Astro receiving wallet for KBZPay, WavePay, AYAPay, and MMQR.",
    noQrNote:
      "No official QR image is available yet. Do not use a generated QR. Pay this number only.",
    transactionId: "Transaction ID",
    slipUpload: "Payment slip image",
    slipHint: "Tap to upload a slip image",
    submit: "Submit",
    submitting: "Submitting…",
    submitted: "Submitted. Please wait for verification.",
    validationError: "Choose a plan and add a transaction ID and slip image.",
    back: "Back",
  },
  zh: {
    registerAsAstrologer: "ဗေဒင်ဆရာအဖြစ် လျှောက်ထားရန် / Register as Astrologer",
    registerSignInHint:
      "请先登录再申请成为占星师。提交后需管理员批准才会开放工作台。",
    planBadgeFree: "Free",
    planBadgePremium: "Premium",
    upgradeCta: "Premium သို့ အဆင့်မြှင့်မည် (Upgrade)",
    resultUpgradeCta:
      "အပတ်စဉ်/လစဉ် ဟောစာတမ်းနှင့် ယတြာ အပြည့်အစုံ ကြည့်ရန် → Upgrade",
    subscriptionTitle: "Premium",
    subscriptionSubtitle: "仅提供月付与年付方案。",
    monthlyPlan: "Monthly",
    yearlyPlan: "Yearly",
    monthlyPrice: "1000 MMK",
    yearlyPrice: "10000 MMK",
    freePlan: "Free",
    paidPlan: "Paid",
    freeFeatures: ["出生日期计算、年龄、星期", "幸运色 / 幸运数字", "基础解读"],
    paidFeatures: ["完整月度与年度解读及化解", "更多已存资料", "无广告使用"],
    bookingSeparateNote:
      "订阅与一对一占星师预约费用分开。每次预约需另行支付。",
    pendingNote: "付款已提交审核。管理员确认前仍为 Free，不会变为 Premium。",
    paymentTitle: "付款",
    paymentMethods: "KBZPay / WavePay / AYAPay / MMQR",
    paymentMethodLabel: "付款方式",
    accountNameLabel: "账户名称",
    walletLabel: "T1 Astro 收款号码",
    temporaryNote:
      "这是临时 T1 Astro 收款钱包，适用于 KBZPay、WavePay、AYAPay 和 MMQR。",
    noQrNote: "尚无正式二维码图片。请勿使用生成的二维码，只向此号码付款。",
    transactionId: "交易编号",
    slipUpload: "付款凭证图片",
    slipHint: "点击上传凭证图片",
    submit: "提交",
    submitting: "提交中…",
    submitted: "已提交，请等待审核。",
    validationError: "请选择方案并填写交易编号和凭证图片。",
    back: "返回",
  },
};

export function useSubscriptionCopy(locale: UiLocale): SubscriptionCopy {
  return subscriptionStrings[locale] ?? subscriptionStrings.en;
}
