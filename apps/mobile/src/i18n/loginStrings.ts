import type { UiLocale } from "./strings";

export type LoginCopy = {
  title: string;
  helper: string;
  continueGoogle: string;
  registerAsAstrologer: string;
  adminLogin: string;
  adminHelper: string;
  adminUsername: string;
  adminPassword: string;
  adminSubmit: string;
  adminInvalid: string;
  adminUnavailable: string;
  adminNetwork: string;
  terms: string;
  privacy: string;
  backToSignIn: string;
  termsTitle: string;
  privacyTitle: string;
  termsBody: string;
  privacyBody: string;
};

const SUPPORT = "support@t1system.uk";

export const loginStrings: Record<UiLocale, LoginCopy> = {
  my: {
    title: "ဝင်ရောက်ရန်",
    helper: "Google အကောင့်ဖြင့် ဝင်ရောက်ပါ",
    continueGoogle: "Google ဖြင့်ဝင်ရန်",
    registerAsAstrologer: "ဗေဒင်ဆရာအဖြစ် စာရင်းသွင်းရန်",
    adminLogin: "အက်ဒမင် ဝင်ရောက်ရန်",
    adminHelper: "အက်ဒမင် အသုံးပြုသူအမည်နှင့် စကားဝှက်ဖြင့် ဝင်ပါ။",
    adminUsername: "အသုံးပြုသူအမည်",
    adminPassword: "စကားဝှက်",
    adminSubmit: "အက်ဒမင်အဖြစ် ဝင်ရန်",
    adminInvalid: "အသုံးပြုသူအမည် သို့မဟုတ် စကားဝှက် မမှန်ပါ။",
    adminUnavailable: "အက်ဒမင် ဝင်ရောက်မှု မရနိုင်သေးပါ။",
    adminNetwork: "ဆာဗာသို့ မရောက်နိုင်ပါ။ ထပ်ကြိုးစားပါ။",
    terms: "ဝန်ဆောင်မှု စည်းကမ်းများ",
    privacy: "ကိုယ်ရေးအချက်အလက် မူဝါဒ",
    backToSignIn: "ဝင်ရောက်ရန် စာမျက်နှာသို့",
    termsTitle: "ဝန်ဆောင်မှု စည်းကမ်းများ",
    privacyTitle: "ကိုယ်ရေးအချက်အလက် မူဝါဒ",
    termsBody: [
      "T1 Astro ကို အသုံးပြုခြင်းဖြင့် ဤစည်းကမ်းများကို လက်ခံပါသည်။",
      "အကောင့်ဝင်ရန် Google သို့မဟုတ် ဖုန်းနံပါတ် OTP ကိုသာ အသုံးပြုပါ။ အသုံးပြုသူ အခန်းကဏ္ဍကို ဆာဗာက သတ်မှတ်ပါသည်။",
      "ဟောစာတမ်းနှင့် တွက်ချက်မှုများသည် လမ်းညွှန်/ဖျော်ဖြေရေးအတွက် ဖြစ်ပြီး ကျန်းမာရေး၊ ဥပဒေ သို့မဟုတ် ငွေကြေး အကြံဉာဏ် မဟုတ်ပါ။",
      `မေးခွန်းများအတွက် ${SUPPORT} သို့ ဆက်သွယ်ပါ။`,
    ].join("\n\n"),
    privacyBody: [
      "T1 Astro သည် အကောင့်ဝင်ရန် Google အချက်အလက် သို့မဟုတ် ဖုန်းနံပါတ်ကို အသုံးပြုနိုင်ပါသည်။",
      "ဇာတာတွက်ချက်ရန် ထည့်သည့် နာမည်၊ မွေးသက္ကရာဇ်နှင့် ဆက်စပ်အချက်များကို ဝန်ဆောင်မှု ပေးရန်အတွက်သာ အသုံးပြုပါသည်။",
      "ဗေဒင်ဆရာ ငွေပေးချေမှု အချက်အလက်များကို အများပြည်သူ ဈေးကွက်တွင် မပြပါ။",
      `ကိုယ်ရေးအချက်အလက်ဆိုင်ရာ မေးခွန်းများအတွက် ${SUPPORT} သို့ ဆက်သွယ်ပါ။`,
    ].join("\n\n"),
  },
  en: {
    title: "Sign in",
    helper: "Sign in with your Google account",
    continueGoogle: "Continue with Google",
    registerAsAstrologer: "Register as Astrologer",
    adminLogin: "Admin login",
    adminHelper: "Sign in with the admin username and password.",
    adminUsername: "Username",
    adminPassword: "Password",
    adminSubmit: "Sign in as admin",
    adminInvalid: "Username or password is incorrect.",
    adminUnavailable: "Admin login is not available.",
    adminNetwork: "Could not reach the server. Try again.",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    backToSignIn: "Back to Sign in",
    termsTitle: "Terms of Service",
    privacyTitle: "Privacy Policy",
    termsBody: [
      "By using T1 Astro you agree to these terms.",
      "Sign in with Google or Phone OTP only. Your role comes from the server.",
      "Readings and calculations are for guidance and entertainment. They are not medical, legal, or financial advice.",
      `Questions: ${SUPPORT}.`,
    ].join("\n\n"),
    privacyBody: [
      "T1 Astro may use your Google account details or phone number to sign you in.",
      "Name, date of birth, and related details you enter for a reading are used to provide the service.",
      "Astrologer payout details are never shown in the public marketplace.",
      `Privacy questions: ${SUPPORT}.`,
    ].join("\n\n"),
  },
  zh: {
    title: "登录",
    helper: "使用 Google 账号登录",
    continueGoogle: "使用 Google 继续",
    registerAsAstrologer: "占卜师注册",
    adminLogin: "管理员登录",
    adminHelper: "请使用管理员用户名和密码登录。",
    adminUsername: "用户名",
    adminPassword: "密码",
    adminSubmit: "以管理员身份登录",
    adminInvalid: "用户名或密码不正确。",
    adminUnavailable: "暂时无法使用管理员登录。",
    adminNetwork: "无法连接服务器，请重试。",
    terms: "服务条款",
    privacy: "隐私政策",
    backToSignIn: "返回登录",
    termsTitle: "服务条款",
    privacyTitle: "隐私政策",
    termsBody: [
      "使用 T1 Astro 即表示您同意本条款。",
      "请仅通过 Google 或手机验证码登录。角色由服务器确定。",
      "解读与计算结果仅供参考和娱乐，不构成医疗、法律或财务建议。",
      `如有疑问，请联系 ${SUPPORT}。`,
    ].join("\n\n"),
    privacyBody: [
      "T1 Astro 可能使用您的 Google 账户信息或手机号完成登录。",
      "您为解读输入的姓名、出生日期及相关信息仅用于提供服务。",
      "占星师收款信息不会出现在公开市场中。",
      `隐私相关问题请联系 ${SUPPORT}。`,
    ].join("\n\n"),
  },
};

export function useLoginCopy(locale: UiLocale): LoginCopy {
  return loginStrings[locale] ?? loginStrings.en;
}
