import type { UiLocale } from "./strings";

/** Astrologer Mode copy (my default, en, zh = zh-CN). */
export type AstrologerDict = {
  astroBrand: string;
  astroDashboardTitle: string;
  tabOverview: string;
  tabClients: string;
  tabReadings: string;
  tabChart: string;
  tabBookings: string;
  tabEarnings: string;
  todayBookings: string;
  unreadChats: string;
  pendingChats: string;
  capacity: string;
  capacityValue: (current: number, limit: number) => string;
  monthPayout: string;
  bannerStatus: string;
  featuredOn: string;
  featuredOff: string;
  clientsTitle: string;
  clientsEmpty: string;
  clientDetail: string;
  birthDate: string;
  mweNan: string;
  westernAge: string;
  birthTime: string;
  birthCity: string;
  notProvided: string;
  assignedBy: string;
  assignmentAuto: string;
  assignmentAdmin: string;
  assignmentUser: string;
  close: string;
  readingsTitle: string;
  readingsEmpty: string;
  periodWeekly: string;
  periodMonthly: string;
  periodYearly: string;
  notes: string;
  remedies: string;
  warnings: string;
  dos: string;
  donts: string;
  saveDraft: string;
  sendReading: string;
  readingSent: string;
  readingDraft: string;
  newReading: string;
  editReading: string;
  bookingsTitle: string;
  bookingsEmpty: string;
  statusPendingPayment: string;
  statusConfirmed: string;
  statusCompleted: string;
  statusCancelled: string;
  openChat: string;
  chatLocked: string;
  chatTitle: string;
  chatEmpty: string;
  chatPlaceholder: string;
  chatSend: string;
  chatSnippets: string;
  chatClientDetails: string;
  chatHideDetails: string;
  micStart: string;
  micStop: string;
  listening: string;
  speechLangMy: string;
  speechLangEn: string;
  speechLangZh: string;
  micPermissionDenied: string;
  openSettings: string;
  useTypingFallback: string;
  speechErrorKeepDraft: string;
  networkErrorKeepDraft: string;
  chatTranslate: string;
  chatTranslating: string;
  chatTranslateTarget: string;
  chatOriginalBurmese: string;
  chatTranslationPreview: string;
  chatStubTranslationNote: string;
  chatLiveTranslationNote: string;
  splitClients: string;
  birthChart: string;
  birthChartSummary: string;
  clientLanguage: string;
  earningsTitle: string;
  consultationFee: string;
  platformCommission: string;
  commissionValue: (pct: number) => string;
  payoutHistory: string;
  payoutEmpty: string;
  payoutPending: string;
  payoutPaid: string;
  grossFee: string;
  netPayout: string;
  profileSection: string;
  bio: string;
  specialties: string;
  languages: string;
  experience: string;
  yearsExperience: (n: number) => string;
  capacityAvailability: string;
  monetizationNote: string;
  weeklyPayoutCopy: string;
  upcomingMondayPayout: string;
  payoutPendingStatus: string;
  transferRefLabel: string;
  loading: string;
  loadError: string;
  emptyOwnData: string;
  pendingTitle: string;
  pendingSubtitle: string;
  pendingVerification: string;
  pendingVerificationDone: string;
  pendingProfile: string;
  pendingRegistration: string;
  pendingApproval: string;
  feePaid: string;
  feeUnpaid: string;
  feeWaived: string;
  feePendingVerification: string;
  suspendedTitle: string;
  suspendedBody: string;
  supportContact: string;
  adminContact: string;
  applyTitle: string;
  applySubtitle: string;
  applyCta: string;
  registerTitle: string;
  registerSubtitle: string;
  registerStep: (n: number) => string;
  stepProfile: string;
  stepSkills: string;
  stepFeesPayout: string;
  stepPayout: string;
  stepPayment: string;
  displayName: string;
  phone: string;
  email: string;
  cityRegion: string;
  avatarUrl: string;
  avatarPlaceholder: string;
  profilePhoto: string;
  profilePhotoOptional: string;
  profilePhotoPick: string;
  profilePhotoChange: string;
  bioPlaceholder: string;
  errorDisplayNameRequired: string;
  errorPhoneRequired: string;
  errorPhoneInvalid: string;
  errorCityRequired: string;
  errorExperienceRequired: string;
  errorExperienceInvalid: string;
  errorSpecialtiesRequired: string;
  errorLanguagesRequired: string;
  errorBioRequired: string;
  specialtyMahabote: string;
  specialtyKp: string;
  specialtyHoroscope: string;
  specialtyRemedies: string;
  specialtyLove: string;
  specialtyCareer: string;
  specialtyEducation: string;
  specialtyHealth: string;
  langMy: string;
  langEn: string;
  langZh: string;
  experienceYears: string;
  proofNotes: string;
  proofNotesHint: string;
  consultationFeeHint: string;
  capacityLimit: string;
  annualRegistrationFee: string;
  annualRegistrationNote: string;
  regPaymentMethod: string;
  payoutSection: string;
  payoutMethod: string;
  payoutAccountName: string;
  payoutAccountNumber: string;
  payoutQrUpload: string;
  payoutQrPlaceholder: string;
  payoutTermsTitle: string;
  payoutTermsBody: string;
  termsCheckbox: string;
  back: string;
  next: string;
  submitRegister: string;
  submitting: string;
  validationError: string;
  errorTransactionIdRequired: string;
  errorSlipRequired: string;
  errorSlipInvalid: string;
  errorSlipTooLarge: string;
  errorTermsRequired: string;
  errorPayoutNameRequired: string;
  errorPayoutAccountRequired: string;
  errorPaymentMethodInvalid: string;
  errorSignInRequired: string;
  errorAlreadyPending: string;
  errorAlreadyApproved: string;
  errorSubmitNetwork: string;
  errorSubmitFailed: string;
  registrationExpires: string;
  renewBanner: string;
  renewCta: string;
  logout: string;
  lang: string;
  noTodayBookings: string;
  todayEmptyNext: string;
  clientsEmptyNext: string;
  readingsEmptyNext: string;
  bookingsEmptyNext: string;
  earningsQrEmpty: string;
  earningsPayoutEmpty: string;
  earningsMondayEmpty: string;
  payoutAccountSummary: string;
  mondayPayoutBalance: string;
  chartTitle: string;
  chartName: string;
  chartBirthDate: string;
  chartBirthTime: string;
  chartBirthPlace: string;
  chartLatitude: string;
  chartLongitude: string;
  chartPlaceHint: string;
  chartCalculate: string;
  chartSave: string;
  chartSaved: string;
  chartResultTitle: string;
  chartNeedPlace: string;
  chartNeedCoords: string;
  chartSaveFailed: string;
  chartRecalculate: string;
  chartTimezone: string;
  chartNeedTime: string;
  chartTabSummary: string;
  chartTabPlanets: string;
  chartTabMahabote: string;
  chartTabNotes: string;
  chartMahaboteUnset: string;
  chartNotesPlaceholder: string;
  chartLagna: string;
  chartWeekday: string;
  chartMahabote: string;
  savedChart: string;
  myQrShare: string;
  qrShareHint: string;
  availableOnT1Astro: string;
  verifiedBadge: string;
  downloadQrOnly: string;
  saveShareCard: string;
  copyLink: string;
  linkCopied: string;
  qrActionFailed: string;
  publicProfileTitle: string;
  publicProfileMissing: string;
  openedFromQr: string;
  backToApp: string;
};

export const astrologerStrings: Record<UiLocale, AstrologerDict> = {
  my: {
    astroBrand: "T1 Astro",
    astroDashboardTitle: "ဆရာ ဒက်ရှ်ဘုတ်",
    tabOverview: "ယနေ့",
    tabClients: "ကလိုင်းယင့်",
    tabReadings: "ဟောစာတမ်း / ယတြာ",
    tabChart: "ဇာတာထုတ်ရန်",
    tabBookings: "Booking / Chat",
    tabEarnings: "ဝင်ငွေ / ပရိုဖိုင်",
    todayBookings: "ယနေ့ Booking",
    unreadChats: "မဖတ်ရသေးသော Chat",
    pendingChats: "စောင့်ဆိုင်း Booking",
    capacity: "Active ကလိုင်းယင့်",
    capacityValue: (c, l) => `${c} / ${l}`,
    monthPayout: "ဤလ consultation payout",
    bannerStatus: "Banner / Featured",
    featuredOn: "Featured ဖွင့်ထားသည်",
    featuredOff: "Featured မဟုတ်",
    clientsTitle: "Assigned ကလိုင်းယင့်များ",
    clientsEmpty: "ကလိုင်းယင့် မရှိသေးပါ။ ဇာတာထုတ်ရန် တက်ဘ်တွင် အမည်နှင့် မွေးစာရင်း ထည့်ပြီး သိမ်းပါ။",
    clientDetail: "အသေးစိတ်",
    birthDate: "မွေးသက္ကရာဇ်",
    mweNan: "မွေးနံ",
    westernAge: "အသက် (Western)",
    birthTime: "မွေးချိန်",
    birthCity: "မွေးဖွားရာမြို့",
    notProvided: "မထည့်ရသေး",
    assignedBy: "Assign လုပ်သူ",
    assignmentAuto: "အလိုအလျောက်",
    assignmentAdmin: "Admin",
    assignmentUser: "အသုံးပြုသူ ရွေးချယ်",
    close: "ပိတ်မည်",
    readingsTitle: "ဟောစာတမ်းနှင့် ယတြာ",
    readingsEmpty: "မှတ်စု မရှိသေးပါ။ ကလိုင်းယင့် ရှိမှ မှတ်စု အသစ် ရေးနိုင်သည်။ ဇာတာထုတ်ရန် တက်ဘ်တွင် ကလိုင်းယင့် သိမ်းပါ။",
    periodWeekly: "အပတ်စဉ်",
    periodMonthly: "လစဉ်",
    periodYearly: "နှစ်စဉ်",
    notes: "မှတ်ချက်",
    remedies: "ယတြာ",
    warnings: "သတိပေးချက်",
    dos: "လုပ်သင့်",
    donts: "မလုပ်သင့်",
    saveDraft: "မူကြမ်း သိမ်းမည်",
    sendReading: "ပို့မည်",
    readingSent: "ပို့ပြီး",
    readingDraft: "မူကြမ်း",
    newReading: "မှတ်စု အသစ်",
    editReading: "ပြင်မည်",
    bookingsTitle: "Booking နှင့် Chat",
    bookingsEmpty: "Booking မရှိသေးပါ။ ကလိုင်းယင့် booking ဝင်လာလျှင် ဤနေရာတွင် Chat ဖွင့်နိုင်သည်။",
    statusPendingPayment: "ငွေပေးချေရန်",
    statusConfirmed: "အတည်ပြုပြီး",
    statusCompleted: "ပြီးဆုံး",
    statusCancelled: "ပယ်ဖျက်",
    openChat: "Chat ဖွင့်မည်",
    chatLocked: "Confirmed booking သာ Chat ရပါသည်",
    chatTitle: "1:1 Chat",
    chatEmpty: "မက်ဆေ့ မရှိသေးပါ။",
    chatPlaceholder: "စာရိုက်ပါ…",
    chatSend: "ပို့မည်",
    chatSnippets: "အမြန်စာကြောင်း",
    chatClientDetails: "ကလိုင်းယင့် အချက်အလက်",
    chatHideDetails: "ထပ်နှိပ်၍ ဖုံးနိုင်သည်",
    micStart: "အသံစတင်",
    micStop: "အသံရပ်",
    listening: "နားထောင်နေသည်…",
    speechLangMy: "my-MM",
    speechLangEn: "en-US",
    speechLangZh: "zh-CN",
    micPermissionDenied:
      "မိုက်ခရိုဖုန်း ခွင့်ပြုချက် မရပါ။ Settings တွင် ဖွင့်ပါ သို့မဟုတ် စာရိုက် / template သုံးပါ။",
    openSettings: "Settings ဖွင့်မည်",
    useTypingFallback: "စာရိုက် / template သုံးမည်",
    speechErrorKeepDraft:
      "အသံမှစာ မရနိုင်ပါ။ မူကြမ်း ထားရှိပြီး — ပြင်ပြီး ပို့နိုင်သည်။",
    networkErrorKeepDraft:
      "ကွန်ရက် ချို့ယွင်း — မူကြမ်း ထားရှိပြီး။ ထပ်ကြိုးစား သို့မဟုတ် စာရိုက်ပါ။",
    chatTranslate: "ဘာသာပြန်",
    chatTranslating: "ပြန်နေသည်…",
    chatTranslateTarget: "ပို့မည့် ဘာသာ",
    chatOriginalBurmese: "မူရင်း မြန်မာ",
    chatTranslationPreview: "ဘာသာပြန် အကြိုကြည့်",
    chatStubTranslationNote:
      "ဒေသတွင်း stub ဘာသာပြန် — live API key မရှိသေးပါ။ ပို့ရန် Send ကို နှိပ်ပါ။",
    chatLiveTranslationNote: "Live ဘာသာပြန်။ ပို့ရန် Send ကို နှိပ်ပါ။",
    splitClients: "ကလိုင်းယင့် စာရင်း",
    birthChart: "ဇာတာခွင်",
    birthChartSummary: "မွေးနံ / အသက် / မွေးချိန် အကျဉ်း",
    clientLanguage: "ကလိုင်းယင့် ဘာသာ",
    earningsTitle: "Consultation ဝင်ငွေ",
    consultationFee: "Consultation fee",
    platformCommission: "Platform ကော်မရှင်",
    commissionValue: (pct) => `${pct}%`,
    payoutHistory: "Net payout မှတ်တမ်း",
    payoutEmpty: "Payout မရှိသေးပါ။ ပြီးစီးသော consultation ပြီးမှ တနင်္လာ payout ပေါ်ပါမည်။",
    payoutPending: "စောင့်ဆိုင်း",
    payoutPaid: "ပေးပြီး",
    grossFee: "Gross fee",
    netPayout: "Net payout",
    profileSection: "ပရိုဖိုင်",
    bio: "အကြောင်းအရာ",
    specialties: "အထူးပြု",
    languages: "ဘာသာစကား",
    experience: "အတွေ့အကြုံ",
    yearsExperience: (n) => `${n} နှစ်`,
    capacityAvailability: "Capacity / ရရှိနိုင်ချိန်",
    monetizationNote:
      "Subscription ≠ booking fee။ ဆရာသည် consultation fee / payout သာ မြင်ရသည်။",
    weeklyPayoutCopy:
      "အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ ပြီးစီးသော ဟောပြောမှုများကို တနင်္လာနေ့တိုင်း ၁၀% ကော်မရှင်ဖြတ်၍ စုပေါင်း လွှဲပေးပါမည်။",
    upcomingMondayPayout: "လာမည့် တနင်္လာ ခန့်မှန်း payout",
    payoutPendingStatus: "payout_pending",
    transferRefLabel: "လွှဲပြောင်း နံပါတ်",
    loading: "ဖွင့်နေသည်…",
    loadError: "ဒေတာ မရနိုင်ပါ။ ထပ်ကြိုးစားပါ။",
    emptyOwnData: "သင့်အတွက် ဒေတာ မရှိသေးပါ။",
    pendingTitle: "အတည်ပြုရန် စောင့်ဆိုင်းနေသည်",
    pendingSubtitle:
      "Admin အတည်ပြုပြီးမှ ဒက်ရှ်ဘုတ်နှင့် marketplace ကိရိယာများ ရပါမည်။",
    pendingVerification: "Verification",
    pendingVerificationDone: "စာရွက်စာတမ်း တင်ပြီး",
    pendingProfile: "Profile ပြည့်စုံမှု",
    pendingRegistration: "Registration fee",
    pendingApproval: "Approval အခြေအနေ",
    feePaid: "ပေးပြီး",
    feeUnpaid: "မပေးရသေး",
    feeWaived: "လွှတ်ထား",
    feePendingVerification: "တင်ပြီး — Admin စိစစ်ရန်",
    suspendedTitle: "အကောင့် ဆိုင်းငံ့ထားသည်",
    suspendedBody:
      "သင့် astrologer အကောင့်ကို ယာယီပိတ်ထားသည်။ Marketplace / booking မရပါ။",
    supportContact: "Support ဆက်သွယ်ရန်",
    adminContact: "Admin ဆက်သွယ်ရန်",
    applyTitle: "ဗေဒင်ဆရာ လျှောက်ထားရန်",
    applySubtitle: "Rejected သို့မဟုတ် မလျှောက်ရသေးပါက မှတ်ပုံတင်ဖောင်သို့ သွားပါ။",
    applyCta: "မှတ်ပုံတင် စတင်မည်",
    registerTitle: "ဆရာ မှတ်ပုံတင်ခြင်း",
    registerSubtitle: "အဆင့် ၃ ဆင့် — Admin အတည်ပြုရန် တင်သွင်းမည်။",
    registerStep: (n) => `အဆင့် ${n} / 3`,
    stepProfile: "ပရိုဖိုင်",
    stepSkills: "အထူးပြု / ဘာသာ",
    stepFeesPayout: "ကြေး + Payout",
    stepPayout: "Payout အကောင့်",
    stepPayment: "ငွေပေးချေမှု",
    displayName: "ပြသမည့် နာမည်",
    phone: "ဖုန်း",
    email: "အီးမေးလ်",
    cityRegion: "မြို့ / တိုင်းဒေသ",
    avatarUrl: "Avatar URL",
    avatarPlaceholder: "ပုံ URL ထည့်ပါ",
    profilePhoto: "ပရိုဖိုင်ပုံ",
    profilePhotoOptional: "(မဖြစ်မနေ မလို)",
    profilePhotoPick: "ပုံ ရွေးမည်",
    profilePhotoChange: "ပုံ ပြောင်းမည်",
    bioPlaceholder:
      "မိမိ၏ ဟောပြောမှု အတွေ့အကြုံနှင့် ဝန်ဆောင်မှု အကျဉ်းကို ရေးပါ",
    errorDisplayNameRequired: "ပြသမည့် နာမည် ထည့်ပါ။",
    errorPhoneRequired: "ဖုန်းနံပါတ် ထည့်ပါ။",
    errorPhoneInvalid: "မှန်ကန်သော မြန်မာ ဖုန်းနံပါတ် ထည့်ပါ။",
    errorCityRequired: "မြို့ / တိုင်းဒေသ ထည့်ပါ။",
    errorExperienceRequired: "အတွေ့အကြုံ နှစ် ထည့်ပါ။",
    errorExperienceInvalid: "အတွေ့အကြုံ နှစ်ကို ၀ မှ ၈၀ အတွင်း ကိန်းပြည့်ဖြင့် ထည့်ပါ။",
    errorSpecialtiesRequired: "အထူးပြု အနည်းဆုံး တစ်ခု ရွေးပါ။",
    errorLanguagesRequired: "ဘာသာစကား အနည်းဆုံး တစ်ခု ရွေးပါ။",
    errorBioRequired: "အကြောင်းအရာကို အနည်းဆုံး စာလုံး ၂၀ ရေးပါ။",
    specialtyMahabote: "မဟာဘုတ်",
    specialtyKp: "KP",
    specialtyHoroscope: "ဟောစာ",
    specialtyRemedies: "ယတြာ",
    specialtyLove: "အချစ်",
    specialtyCareer: "အလုပ်အကိုင်",
    specialtyEducation: "ပညာရေး",
    specialtyHealth: "ကျန်းမာရေး",
    langMy: "မြန်မာ",
    langEn: "English",
    langZh: "中文 (zh-CN)",
    experienceYears: "အတွေ့အကြုံ (နှစ်)",
    proofNotes: "သက်သေ / မှတ်ချက် (optional)",
    proofNotesHint: "လက်မှတ်၊ အတွေ့အကြုံ အကျဉ်း စသည်",
    consultationFeeHint:
      "Consultation / booking fee — subscription ဈေးနှင့် မတူပါ။",
    capacityLimit: "Capacity limit",
    annualRegistrationFee: "နှစ်စဉ် မှတ်ပုံတင်ကြေး ၁၀,၀၀၀ ကျပ် / နှစ်",
    annualRegistrationNote:
      "KBZPay / WavePay / AYAPay / MMQR ဖြင့် ပေးချေနိုင်သည်",
    regPaymentMethod: "ငွေပေးချေနည်း",
    payoutSection: "Payout အကောင့် (ကိုယ်ပိုင် — marketplace မပြ)",
    payoutMethod: "Payout နည်း",
    payoutAccountName: "အကောင့်နာမည်",
    payoutAccountNumber: "ဖုန်း / အကောင့်နံပါတ်",
    payoutQrUpload: "QR ပုံ",
    payoutQrPlaceholder: "QR ပုံ URL",
    payoutTermsTitle: "ဟောခခွဲဝေမှုနှင့် ငွေလွှဲပေးမည့် စည်းကမ်း",
    payoutTermsBody:
      "ဟောခရရှိငွေ၏ ၁၀% ကို T1 Astro ဝန်ဆောင်ခအဖြစ် နုတ်ယူပြီး ကျန် ၉၀% ကို အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ စာရင်းပိတ်ကာ တနင်္လာနေ့တိုင်း မှတ်ပုံတင်ထားသော Payout အကောင့်ထဲသို့ လွှဲပေးပါမည်။",
    termsCheckbox:
      "စည်းကမ်းချက်များ၊ ဟောခ၏ ၁၀% ကော်မရှင်နှင့် အပတ်စဉ် တနင်္လာနေ့တိုင်း Payout လွှဲပေးမည့် စနစ်ကို လက်ခံပါသည်။",
    back: "နောက်သို့",
    next: "ရှေ့သို့",
    submitRegister: "တင်သွင်းမည်",
    submitting: "တင်နေသည်…",
    validationError: "လိုအပ်သော အချက်အလက် ပြည့်စုံအောင် ဖြည့်ပါ။",
    errorTransactionIdRequired: "Transaction ID ထည့်ပါ။",
    errorSlipRequired: "ငွေပေးချေမှု slip ပုံ တင်ပါ။",
    errorSlipInvalid: "slip ပုံကို JPG, PNG သို့မဟုတ် WEBP ဖြင့် တင်ပါ။",
    errorSlipTooLarge:
      "slip ပုံ အရွယ်အစား ကြီးလွန်းသည်။ ပိုသေးသော ပုံကို ရွေးပါ။",
    errorTermsRequired:
      "စည်းကမ်းချက်များ၊ ၁၀% ကော်မရှင်နှင့် တနင်္လာနေ့ Payout စည်းကမ်းကို လက်ခံပါ။",
    errorPayoutNameRequired: "Payout အကောင့်နာမည် ထည့်ပါ။",
    errorPayoutAccountRequired: "Payout အကောင့်နံပါတ် ထည့်ပါ။",
    errorPaymentMethodInvalid: "ငွေပေးချေနည်းကို ရွေးပါ။",
    errorSignInRequired: "လျှောက်လွှာ မတင်မီ ဝင်ရောက်ပါ။",
    errorAlreadyPending:
      "ဤအကောင့်၏ လျှောက်လွှာကို တင်ပြီးဖြစ်သည်။ အတည်ပြုရန် စောင့်ဆိုင်းနေသည်။",
    errorAlreadyApproved: "ဤအကောင့်ကို အတည်ပြုပြီးဖြစ်သည်။",
    errorSubmitNetwork: "ကွန်ရက် ချိတ်ဆက်၍ မရပါ။ ထပ်ကြိုးစားပါ။",
    errorSubmitFailed: "လျှောက်လွှာ တင်၍ မရပါ။ ထပ်ကြိုးစားပါ။",
    registrationExpires: "မှတ်ပုံတင် သက်တမ်းကုန်",
    renewBanner:
      "မှတ်ပုံတင် သက်တမ်းကုန်ခါနီး — နှစ်စဉ် ၁၀,၀၀၀ ကျပ် ဖြင့် သက်တမ်းတိုးပါ။",
    renewCta: "သက်တမ်းတိုးမည်",
    logout: "ထွက်မည်",
    lang: "ဘာသာ",
    noTodayBookings: "ယနေ့ booking မရှိပါ။",
    todayEmptyNext: "ယနေ့ booking မရှိသေးပါ။ Booking / Chat တက်ဘ်ကို ဖွင့်ပြီး booking အသစ်များကို စစ်ပါ။",
    clientsEmptyNext: "ဇာတာထုတ်ရန် တက်ဘ်တွင် အမည်၊ မွေးရက်နှင့် မွေးရပ် ထည့်ပြီး ကလိုင်းယင့်အဖြစ် သိမ်းပါ။",
    readingsEmptyNext: "ကလိုင်းယင့် သိမ်းပြီးမှ ဟောစာတမ်း / ယတြာ မှတ်စု အသစ် ရေးနိုင်သည်။",
    bookingsEmptyNext: "ကလိုင်းယင့် booking ဝင်လာရန် ဆိုင်းငံ့ပါ။ QR ကို ဝင်ငွေ / ပရိုဖိုင် တက်ဘ်မှ မျှဝေနိုင်သည်။",
    earningsQrEmpty: "QR မရသေးပါ။ အတည်ပြုပြီး public slug ရမှ ဤနေရာတွင် ပြပါမည်။",
    earningsPayoutEmpty: "Payout အကောင့် မရှိသေးပါ။ မှတ်ပုံတင်စဉ် ထည့်ထားသော အကောင့်ကို စစ်ပါ။",
    earningsMondayEmpty: "တနင်္လာ ၉၀% payout လက်ကျန် မရှိသေးပါ။ ပြီးစီးသော consultation စာရင်း ပေါ်မှ ဤနေရာတွင် ပြပါမည်။",
    payoutAccountSummary: "Payout အကောင့် အကျဉ်း",
    mondayPayoutBalance: "တနင်္လာ ၉၀% payout လက်ကျန်",
    chartTitle: "ဇာတာထုတ်ရန်",
    chartName: "အမည်",
    chartBirthDate: "မွေးရက် / လ / နှစ်",
    chartBirthTime: "မွေးဖွားချိန်",
    chartBirthPlace: "မွေးရပ် (မြို့/ရွာ)",
    chartLatitude: "Latitude",
    chartLongitude: "Longitude",
    chartPlaceHint: "မြို့ သို့မဟုတ် ရွာ ရွေးပါ။ Latitude နှင့် Longitude အလိုအလျောက် ပြည့်ပါမည်။ လိုအပ်လျှင် ကိုယ်တိုင် ပြင်နိုင်သည်။",
    chartCalculate: "ဇာတာထုတ်မည်",
    chartSave: "ကလိုင်းယင့်အဖြစ် သိမ်းမည်",
    chartSaved: "ကလိုင်းယင့် စာရင်းတွင် သိမ်းပြီးပါပြီ။",
    chartResultTitle: "တွက်ချက်မှု ရလဒ်",
    chartNeedPlace: "မွေးရပ် (မြို့/ရွာ) ထည့်ပါ။",
    chartNeedCoords: "Latitude နှင့် Longitude ကို မှန်ကန်အောင် ထည့်ပါ။",
    chartSaveFailed: "ကလိုင်းယင့် သိမ်း၍ မရပါ။ ထပ်ကြိုးစားပါ။",
    chartRecalculate: "ပြန်လည် တွက်ချက်မည်",
    chartTimezone: "အချိန်ဇုန်",
    chartNeedTime: "မွေးဖွားချိန်ကို HH:MM ပုံစံဖြင့် ထည့်ပါ။",
    chartTabSummary: "အနှစ်ချုပ်",
    chartTabPlanets: "ဂြိုဟ်စီးဂြိုဟ်နင်း",
    chartTabMahabote: "မဟာဘုတ်",
    chartTabNotes: "ဟောစာ / ယတြာ",
    chartMahaboteUnset: "မဟာဘုတ် စည်းမျဉ်း မသတ်မှတ်ရသေးပါ။",
    chartNotesPlaceholder: "ဟောစာနှင့် ယတြာ မှတ်စု ရေးပါ။",
    chartLagna: "လဂ်",
    chartWeekday: "နေ့နံ",
    chartMahabote: "မဟာဘုတ်",
    savedChart: "သိမ်းထားသော ဇာတာ",
    myQrShare: "ကျွန်ုပ်၏ QR နှင့် မျှဝေရန်",
    qrShareHint: "ကလိုင်းယင့်များထံ ဤလင့်ခ်ကို မျှဝေပါ။",
    availableOnT1Astro: "T1 Astro တွင် ရရှိနိုင်သည်",
    verifiedBadge: "အတည်ပြုပြီး",
    downloadQrOnly: "QR သီးသန့် ဒေါင်းလုဒ်",
    saveShareCard: "ကတ် သိမ်း / မျှဝေ",
    copyLink: "လင့်ခ် ကူးယူ",
    linkCopied: "လင့်ခ် ကူးပြီးပါပြီ",
    qrActionFailed: "လုပ်ဆောင်၍ မရပါ။ ထပ်ကြိုးစားပါ။",
    publicProfileTitle: "ဗေဒင်ဆရာ ပရိုဖိုင်",
    publicProfileMissing: "ဤပရိုဖိုင်ကို မတွေ့ပါ။",
    openedFromQr: "QR မှ ဖွင့်ထားသည်",
    backToApp: "အက်ပ်သို့ ပြန်မည်",
  },
  en: {
    astroBrand: "T1 Astro",
    astroDashboardTitle: "Astrologer dashboard",
    tabOverview: "Today",
    tabClients: "Clients",
    tabReadings: "Readings",
    tabChart: "Chart",
    tabBookings: "Bookings",
    tabEarnings: "Earnings",
    todayBookings: "Today's bookings",
    unreadChats: "Unread chats",
    pendingChats: "Pending bookings",
    capacity: "Active clients",
    capacityValue: (c, l) => `${c} / ${l}`,
    monthPayout: "This month consultation payout",
    bannerStatus: "Banner / Featured",
    featuredOn: "Featured on",
    featuredOff: "Not featured",
    clientsTitle: "Assigned clients",
    clientsEmpty: "No clients yet. Open Chart, enter birth details, and save the client.",
    clientDetail: "Details",
    birthDate: "Birth date",
    mweNan: "Weekday (မွေးနံ)",
    westernAge: "Western age",
    birthTime: "Birth time",
    birthCity: "Birth city",
    notProvided: "Not provided",
    assignedBy: "Assigned by",
    assignmentAuto: "Auto",
    assignmentAdmin: "Admin",
    assignmentUser: "User choice",
    close: "Close",
    readingsTitle: "Readings & remedies",
    readingsEmpty: "No notes yet. Save a client on Chart, then add a reading note.",
    periodWeekly: "Weekly",
    periodMonthly: "Monthly",
    periodYearly: "Yearly",
    notes: "Notes",
    remedies: "Remedies",
    warnings: "Warnings",
    dos: "Do's",
    donts: "Don'ts",
    saveDraft: "Save draft",
    sendReading: "Send",
    readingSent: "Sent",
    readingDraft: "Draft",
    newReading: "New note",
    editReading: "Edit",
    bookingsTitle: "Bookings & chat",
    bookingsEmpty: "No bookings yet. New client bookings will appear here for chat.",
    statusPendingPayment: "Pending payment",
    statusConfirmed: "Confirmed",
    statusCompleted: "Completed",
    statusCancelled: "Cancelled",
    openChat: "Open chat",
    chatLocked: "Chat opens for confirmed bookings only",
    chatTitle: "1:1 Chat",
    chatEmpty: "No messages yet.",
    chatPlaceholder: "Type a message…",
    chatSend: "Send",
    chatSnippets: "Quick phrases",
    chatClientDetails: "Client details",
    chatHideDetails: "Tap header to collapse",
    micStart: "Start voice",
    micStop: "Stop voice",
    listening: "Listening…",
    speechLangMy: "my-MM",
    speechLangEn: "en-US",
    speechLangZh: "zh-CN",
    micPermissionDenied:
      "Microphone permission denied. Open Settings, or continue with typing and templates.",
    openSettings: "Open Settings",
    useTypingFallback: "Use typing / templates",
    speechErrorKeepDraft:
      "Speech recognition failed. Your draft was kept — edit and send when ready.",
    networkErrorKeepDraft:
      "Network error during speech. Draft kept — retry or type instead.",
    chatTranslate: "Translate",
    chatTranslating: "Translating…",
    chatTranslateTarget: "Target language",
    chatOriginalBurmese: "Original Burmese",
    chatTranslationPreview: "Translation preview",
    chatStubTranslationNote:
      "Local stub translation — no live API key is configured. Press Send to deliver.",
    chatLiveTranslationNote: "Live translation. Press Send to deliver.",
    splitClients: "Clients",
    birthChart: "Birth chart",
    birthChartSummary: "မွေးနံ, age, and birth facts",
    clientLanguage: "Client language",
    earningsTitle: "Consultation earnings",
    consultationFee: "Consultation fee",
    platformCommission: "Platform commission",
    commissionValue: (pct) => `${pct}%`,
    payoutHistory: "Net payout history",
    payoutEmpty: "No payouts yet. Monday payouts appear after completed consultations.",
    payoutPending: "Pending",
    payoutPaid: "Paid",
    grossFee: "Gross fee",
    netPayout: "Net payout",
    profileSection: "Profile",
    bio: "Bio",
    specialties: "Specialties",
    languages: "Languages",
    experience: "Experience",
    yearsExperience: (n) => `${n} years`,
    capacityAvailability: "Capacity / availability",
    monetizationNote:
      "Subscription ≠ booking fee. You only see consultation fees and payouts.",
    weeklyPayoutCopy:
      "အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ ပြီးစီးသော ဟောပြောမှုများကို တနင်္လာနေ့တိုင်း ၁၀% ကော်မရှင်ဖြတ်၍ စုပေါင်း လွှဲပေးပါမည်။",
    upcomingMondayPayout: "Upcoming Monday estimated payout",
    payoutPendingStatus: "payout_pending",
    transferRefLabel: "Transfer ref",
    loading: "Loading…",
    loadError: "Could not load data. Try again.",
    emptyOwnData: "No data for your account yet.",
    pendingTitle: "Awaiting approval",
    pendingSubtitle:
      "Admin approval unlocks the dashboard and marketplace tools.",
    pendingVerification: "Verification",
    pendingVerificationDone: "Documents submitted",
    pendingProfile: "Profile completeness",
    pendingRegistration: "Registration fee",
    pendingApproval: "Approval status",
    feePaid: "Paid",
    feeUnpaid: "Unpaid",
    feeWaived: "Waived",
    feePendingVerification: "Submitted — awaiting verification",
    suspendedTitle: "Account suspended",
    suspendedBody:
      "Your astrologer account is temporarily blocked. Marketplace and bookings are unavailable.",
    supportContact: "Contact support",
    adminContact: "Contact admin",
    applyTitle: "Apply as astrologer",
    applySubtitle: "Rejected or never applied — continue to registration.",
    applyCta: "Start registration",
    registerTitle: "Astrologer registration",
    registerSubtitle: "Three steps — submit for admin approval.",
    registerStep: (n) => `Step ${n} of 3`,
    stepProfile: "Profile",
    stepSkills: "Specialties / languages",
    stepFeesPayout: "Fees & payout",
    stepPayout: "Payout account",
    stepPayment: "Payment",
    displayName: "Display name",
    phone: "Phone",
    email: "Email",
    cityRegion: "City / region",
    avatarUrl: "Avatar URL",
    avatarPlaceholder: "Image URL",
    profilePhoto: "Profile photo",
    profilePhotoOptional: "(optional)",
    profilePhotoPick: "Choose photo",
    profilePhotoChange: "Change photo",
    bioPlaceholder:
      "Briefly describe your reading experience and the services you offer",
    errorDisplayNameRequired: "Enter a display name.",
    errorPhoneRequired: "Enter a phone number.",
    errorPhoneInvalid: "Enter a valid Myanmar phone number.",
    errorCityRequired: "Enter a city or region.",
    errorExperienceRequired: "Enter years of experience.",
    errorExperienceInvalid: "Enter a whole number of years from 0 to 80.",
    errorSpecialtiesRequired: "Choose at least one specialty.",
    errorLanguagesRequired: "Choose at least one language.",
    errorBioRequired: "Write at least 20 characters about your practice.",
    specialtyMahabote: "Mahabote",
    specialtyKp: "KP",
    specialtyHoroscope: "Horoscope",
    specialtyRemedies: "Remedies",
    specialtyLove: "Love",
    specialtyCareer: "Career",
    specialtyEducation: "Education",
    specialtyHealth: "Health",
    langMy: "Myanmar",
    langEn: "English",
    langZh: "Chinese (zh-CN)",
    experienceYears: "Years of experience",
    proofNotes: "Proof notes (optional)",
    proofNotesHint: "Certificates, brief credentials, etc.",
    consultationFeeHint:
      "Consultation / booking fee — not the same as subscription.",
    capacityLimit: "Capacity limit",
    annualRegistrationFee: "Annual registration fee 10,000 Ks / year",
    annualRegistrationNote:
      "Pay with KBZPay, WavePay, AYAPay, or MMQR",
    regPaymentMethod: "Payment method",
    payoutSection: "Payout account (private — never shown in marketplace)",
    payoutMethod: "Payout method",
    payoutAccountName: "Account name",
    payoutAccountNumber: "Phone / account number",
    payoutQrUpload: "QR image",
    payoutQrPlaceholder: "QR image URL",
    payoutTermsTitle: "Commission split and payout terms",
    payoutTermsBody:
      "T1 Astro deducts a 10% platform commission from completed consultation fees. The remaining 90% is paid out every Monday (cut-off: Sunday 23:59) to your registered payout account.",
    termsCheckbox:
      "I accept the Terms, the 10% platform commission on consultation fees, and weekly Monday payouts to my registered account.",
    back: "Back",
    next: "Next",
    submitRegister: "Submit",
    submitting: "Submitting…",
    validationError: "Please complete the required fields.",
    errorTransactionIdRequired: "Enter the transaction ID.",
    errorSlipRequired: "Upload the payment slip image.",
    errorSlipInvalid: "Upload the slip as a JPG, PNG, or WEBP image.",
    errorSlipTooLarge: "The slip image is too large. Choose a smaller image.",
    errorTermsRequired:
      "Accept the terms, the 10% commission, and Monday payouts.",
    errorPayoutNameRequired: "Enter the payout account name.",
    errorPayoutAccountRequired: "Enter the payout account number.",
    errorPaymentMethodInvalid: "Choose a payment method.",
    errorSignInRequired: "Sign in before submitting the application.",
    errorAlreadyPending:
      "This account already has a pending application. Approval is still in progress.",
    errorAlreadyApproved: "This account is already approved.",
    errorSubmitNetwork: "Could not reach the server. Try again.",
    errorSubmitFailed: "Could not submit the application. Try again.",
    registrationExpires: "Registration expires",
    renewBanner:
      "Registration expires soon — renew for 10,000 Ks / year.",
    renewCta: "Renew",
    logout: "Log out",
    lang: "Language",
    noTodayBookings: "No bookings today.",
    todayEmptyNext: "No bookings today. Open Booking / Chat to review incoming bookings.",
    clientsEmptyNext: "Open Chart, enter the name, birth date, and birthplace, then save the client.",
    readingsEmptyNext: "Save a client first, then write a new reading note.",
    bookingsEmptyNext: "Wait for a client booking. Share your QR from Earnings / Profile.",
    earningsQrEmpty: "QR is not ready yet. It appears after approval assigns a public slug.",
    earningsPayoutEmpty: "No payout account yet. Check the account saved during registration.",
    earningsMondayEmpty: "No Monday 90% payout balance yet. It appears from the payout ledger after completed consultations.",
    payoutAccountSummary: "Payout account summary",
    mondayPayoutBalance: "Monday 90% payout balance",
    chartTitle: "Calculate chart",
    chartName: "Name",
    chartBirthDate: "Birth day / month / year",
    chartBirthTime: "Birth time",
    chartBirthPlace: "Birthplace (city/village)",
    chartLatitude: "Latitude",
    chartLongitude: "Longitude",
    chartPlaceHint: "Choose a city or village to fill latitude and longitude. You can still edit both fields.",
    chartCalculate: "Calculate",
    chartSave: "Save as client",
    chartSaved: "Saved to the Clients tab.",
    chartResultTitle: "Calculated result",
    chartNeedPlace: "Enter the birthplace city or village.",
    chartNeedCoords: "Enter a valid latitude and longitude.",
    chartSaveFailed: "Could not save the client. Try again.",
    chartRecalculate: "Calculate again",
    chartTimezone: "Time zone",
    chartNeedTime: "Enter the birth time as HH:MM.",
    chartTabSummary: "Summary",
    chartTabPlanets: "Planets",
    chartTabMahabote: "Mahabote",
    chartTabNotes: "Reading / remedy",
    chartMahaboteUnset: "Mahabote rules are not set yet.",
    chartNotesPlaceholder: "Write the reading and remedy notes.",
    chartLagna: "Lagna",
    chartWeekday: "Weekday",
    chartMahabote: "Mahabote",
    savedChart: "Saved chart",
    myQrShare: "My QR & Share",
    qrShareHint: "Share this link with clients.",
    availableOnT1Astro: "Available on T1 Astro",
    verifiedBadge: "Verified",
    downloadQrOnly: "Download QR Only",
    saveShareCard: "Save / Share Card",
    copyLink: "Copy Link",
    linkCopied: "Link copied",
    qrActionFailed: "Could not complete that action. Try again.",
    publicProfileTitle: "Astrologer profile",
    publicProfileMissing: "This profile was not found.",
    openedFromQr: "Opened from QR",
    backToApp: "Back to app",
  },
  zh: {
    astroBrand: "T1 Astro",
    astroDashboardTitle: "占星师工作台",
    tabOverview: "今日",
    tabClients: "客户",
    tabReadings: "解读 / 化解",
    tabChart: "排盘",
    tabBookings: "预约 / 聊天",
    tabEarnings: "收益 / 资料",
    todayBookings: "今日预约",
    unreadChats: "未读聊天",
    pendingChats: "待付款预约",
    capacity: "活跃客户",
    capacityValue: (c, l) => `${c} / ${l}`,
    monthPayout: "本月咨询分成",
    bannerStatus: "横幅 / 精选",
    featuredOn: "已精选",
    featuredOff: "未精选",
    clientsTitle: "已分配客户",
    clientsEmpty: "暂无客户。请打开排盘，填写出生资料并保存客户。",
    clientDetail: "详情",
    birthDate: "出生日期",
    mweNan: "出生曜日",
    westernAge: "西式年龄",
    birthTime: "出生时间",
    birthCity: "出生城市",
    notProvided: "未提供",
    assignedBy: "分配方式",
    assignmentAuto: "自动",
    assignmentAdmin: "管理员",
    assignmentUser: "用户选择",
    close: "关闭",
    readingsTitle: "解读与化解",
    readingsEmpty: "暂无笔记。请先在排盘保存客户，再写解读笔记。",
    periodWeekly: "每周",
    periodMonthly: "每月",
    periodYearly: "每年",
    notes: "备注",
    remedies: "化解",
    warnings: "警示",
    dos: "宜",
    donts: "忌",
    saveDraft: "保存草稿",
    sendReading: "发送",
    readingSent: "已发送",
    readingDraft: "草稿",
    newReading: "新建笔记",
    editReading: "编辑",
    bookingsTitle: "预约与聊天",
    bookingsEmpty: "暂无预约。新的客户预约会出现在此处，可打开聊天。",
    statusPendingPayment: "待付款",
    statusConfirmed: "已确认",
    statusCompleted: "已完成",
    statusCancelled: "已取消",
    openChat: "打开聊天",
    chatLocked: "仅已确认预约可聊天",
    chatTitle: "一对一聊天",
    chatEmpty: "暂无消息。",
    chatPlaceholder: "输入消息…",
    chatSend: "发送",
    chatSnippets: "快捷短语",
    chatClientDetails: "客户资料",
    chatHideDetails: "点按标题可收起",
    micStart: "开始语音",
    micStop: "停止语音",
    listening: "正在聆听…",
    speechLangMy: "my-MM",
    speechLangEn: "en-US",
    speechLangZh: "zh-CN",
    micPermissionDenied:
      "麦克风权限被拒绝。请在设置中开启，或改用打字与模板。",
    openSettings: "打开设置",
    useTypingFallback: "改用打字 / 模板",
    speechErrorKeepDraft: "语音识别失败。草稿已保留——可编辑后发送。",
    networkErrorKeepDraft: "语音网络错误。草稿已保留——可重试或改用打字。",
    chatTranslate: "翻译",
    chatTranslating: "翻译中…",
    chatTranslateTarget: "目标语言",
    chatOriginalBurmese: "缅甸语原文",
    chatTranslationPreview: "译文预览",
    chatStubTranslationNote:
      "本地 stub 翻译——尚未配置 live API key。请按发送才会发出。",
    chatLiveTranslationNote: "在线翻译。请按发送才会发出。",
    splitClients: "客户列表",
    birthChart: "ဇာတာခွင်",
    birthChartSummary: "出生曜日、年龄与出生资料",
    clientLanguage: "客户语言",
    earningsTitle: "咨询收益",
    consultationFee: "咨询费",
    platformCommission: "平台佣金",
    commissionValue: (pct) => `${pct}%`,
    payoutHistory: "净分成记录",
    payoutEmpty: "暂无分成。完成咨询后才会出现周一分成。",
    payoutPending: "待结算",
    payoutPaid: "已支付",
    grossFee: "总费用",
    netPayout: "净分成",
    profileSection: "资料",
    bio: "简介",
    specialties: "擅长",
    languages: "语言",
    experience: "经验",
    yearsExperience: (n) => `${n} 年`,
    capacityAvailability: "容量 / 可约时间",
    monetizationNote: "订阅 ≠ 预约费。占星师仅可见咨询费与分成。",
    weeklyPayoutCopy:
      "အပတ်စဉ် တနင်္ဂနွေ ည ၁၁:၅၉ အထိ ပြီးစီးသော ဟောပြောမှုများကို တနင်္လာနေ့တိုင်း ၁၀% ကော်မရှင်ဖြတ်၍ စုပေါင်း လွှဲပေးပါမည်။",
    upcomingMondayPayout: "下周一预计分成",
    payoutPendingStatus: "payout_pending",
    transferRefLabel: "转账单号",
    loading: "加载中…",
    loadError: "无法加载数据，请重试。",
    emptyOwnData: "您的账户暂无数据。",
    pendingTitle: "等待审核",
    pendingSubtitle: "管理员通过后可使用工作台与市场工具。",
    pendingVerification: "认证",
    pendingVerificationDone: "材料已提交",
    pendingProfile: "资料完整度",
    pendingRegistration: "注册费",
    pendingApproval: "审核状态",
    feePaid: "已付",
    feeUnpaid: "未付",
    feeWaived: "已豁免",
    feePendingVerification: "已提交 — 等待审核",
    suspendedTitle: "账户已暂停",
    suspendedBody: "您的占星师账户已暂时停用。市场与预约不可用。",
    supportContact: "联系客服",
    adminContact: "联系管理员",
    applyTitle: "申请成为占星师",
    applySubtitle: "被拒或尚未申请 — 前往注册表单。",
    applyCta: "开始注册",
    registerTitle: "占星师注册",
    registerSubtitle: "共三步 — 提交后等待管理员审核。",
    registerStep: (n) => `第 ${n} / 3 步`,
    stepProfile: "资料",
    stepPayout: "收款账户",
    stepPayment: "付款",
    stepSkills: "擅长 / 语言",
    stepFeesPayout: "费用与收款",
    displayName: "显示名称",
    phone: "手机",
    email: "邮箱",
    cityRegion: "城市 / 地区",
    avatarUrl: "头像 URL",
    avatarPlaceholder: "图片 URL",
    profilePhoto: "头像",
    profilePhotoOptional: "（可选）",
    profilePhotoPick: "选择照片",
    profilePhotoChange: "更换照片",
    bioPlaceholder: "请简要填写您的占卜经验和可提供的服务",
    errorDisplayNameRequired: "请填写显示名称。",
    errorPhoneRequired: "请填写手机号码。",
    errorPhoneInvalid: "请填写有效的缅甸手机号码。",
    errorCityRequired: "请填写城市 / 地区。",
    errorExperienceRequired: "请填写从业年限。",
    errorExperienceInvalid: "从业年限须为 0 到 80 的整数。",
    errorSpecialtiesRequired: "请至少选择一项擅长。",
    errorLanguagesRequired: "请至少选择一种语言。",
    errorBioRequired: "简介至少填写 20 个字符。",
    specialtyMahabote: "Mahabote",
    specialtyKp: "KP",
    specialtyHoroscope: "运势",
    specialtyRemedies: "化解",
    specialtyLove: "感情",
    specialtyCareer: "事业",
    specialtyEducation: "学业",
    specialtyHealth: "健康",
    langMy: "缅甸语",
    langEn: "英语",
    langZh: "中文 (zh-CN)",
    experienceYears: "从业年限",
    proofNotes: "证明备注（可选）",
    proofNotesHint: "证书、简要资历等",
    consultationFeeHint: "咨询 / 预约费 — 与订阅费不同。",
    capacityLimit: "接待上限",
    annualRegistrationFee: "年注册费 10,000 缅元 / 年",
    annualRegistrationNote:
      "可通过 KBZPay / WavePay / AYAPay / MMQR 支付",
    regPaymentMethod: "支付方式",
    payoutSection: "收款账户（私密 — 不在市场展示）",
    payoutMethod: "收款方式",
    payoutAccountName: "账户名",
    payoutAccountNumber: "手机 / 账号",
    payoutQrUpload: "收款码",
    payoutQrPlaceholder: "二维码 URL",
    payoutTermsTitle: "佣金分成与结算条款",
    payoutTermsBody:
      "T1 Astro 将从已完成的咨询费中扣除 10% 作为平台佣金，其余 90% 将于每周一（截止时间：周日 23:59）结算至您注册的收款账户。",
    termsCheckbox:
      "我同意服务条款、咨询费 10% 的平台佣金以及每周一结算至我注册的收款账户。",
    back: "上一步",
    next: "下一步",
    submitRegister: "提交",
    submitting: "提交中…",
    validationError: "请填写必填项。",
    errorTransactionIdRequired: "请填写交易编号。",
    errorSlipRequired: "请上传付款凭证图片。",
    errorSlipInvalid: "请上传 JPG、PNG 或 WEBP 格式的凭证图片。",
    errorSlipTooLarge: "凭证图片过大，请选择较小的图片。",
    errorTermsRequired: "请同意服务条款、10% 佣金以及每周一结算。",
    errorPayoutNameRequired: "请填写收款账户姓名。",
    errorPayoutAccountRequired: "请填写收款账号。",
    errorPaymentMethodInvalid: "请选择付款方式。",
    errorSignInRequired: "请先登录再提交申请。",
    errorAlreadyPending: "该账户已提交申请，正在等待审核。",
    errorAlreadyApproved: "该账户已通过审核。",
    errorSubmitNetwork: "无法连接服务器，请重试。",
    errorSubmitFailed: "无法提交申请，请重试。",
    registrationExpires: "注册到期",
    renewBanner: "注册即将到期 — 请以每年 10,000 缅元续费。",
    renewCta: "续费",
    logout: "退出登录",
    lang: "语言",
    noTodayBookings: "今日无预约。",
    todayEmptyNext: "今日暂无预约。请打开预约 / 聊天查看新预约。",
    clientsEmptyNext: "请打开排盘，填写姓名、出生日期和出生地，然后保存客户。",
    readingsEmptyNext: "请先保存客户，再写新的解读笔记。",
    bookingsEmptyNext: "请等待客户预约。可在收益 / 资料页分享二维码。",
    earningsQrEmpty: "二维码尚未就绪。审核通过并分配公开链接后会显示。",
    earningsPayoutEmpty: "暂无收款账户。请核对注册时保存的账户。",
    earningsMondayEmpty: "暂无周一 90% 分成余额。完成咨询并写入分成账本后会显示。",
    payoutAccountSummary: "收款账户摘要",
    mondayPayoutBalance: "周一 90% 分成余额",
    chartTitle: "排盘计算",
    chartName: "姓名",
    chartBirthDate: "出生日 / 月 / 年",
    chartBirthTime: "出生时间",
    chartBirthPlace: "出生地（城镇/村庄）",
    chartLatitude: "纬度",
    chartLongitude: "经度",
    chartPlaceHint: "选择城镇或村庄后会自动填入纬度和经度，之后仍可手动修改。",
    chartCalculate: "计算",
    chartSave: "保存为客户",
    chartSaved: "已保存到客户页。",
    chartResultTitle: "计算结果",
    chartNeedPlace: "请填写出生城镇或村庄。",
    chartNeedCoords: "请填写有效的纬度和经度。",
    chartSaveFailed: "无法保存客户，请重试。",
    chartRecalculate: "重新计算",
    chartTimezone: "时区",
    chartNeedTime: "请按 HH:MM 填写出生时间。",
    chartTabSummary: "摘要",
    chartTabPlanets: "行星",
    chartTabMahabote: "Mahabote",
    chartTabNotes: "解读 / 化解",
    chartMahaboteUnset: "Mahabote 规则尚未设定。",
    chartNotesPlaceholder: "填写解读与化解笔记。",
    chartLagna: "命宫",
    chartWeekday: "星期",
    chartMahabote: "Mahabote",
    savedChart: "已保存的盘",
    myQrShare: "我的二维码与分享",
    qrShareHint: "将此链接分享给客户。",
    availableOnT1Astro: "可在 T1 Astro 使用",
    verifiedBadge: "已认证",
    downloadQrOnly: "仅下载二维码",
    saveShareCard: "保存 / 分享卡片",
    copyLink: "复制链接",
    linkCopied: "链接已复制",
    qrActionFailed: "无法完成该操作，请重试。",
    publicProfileTitle: "占星师资料",
    publicProfileMissing: "未找到该资料。",
    openedFromQr: "通过二维码打开",
    backToApp: "返回应用",
  },
};

export function useAstrologerCopy(locale: UiLocale): AstrologerDict {
  return astrologerStrings[locale] ?? astrologerStrings.en;
}
