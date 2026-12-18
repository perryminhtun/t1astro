import type { UiLocale } from "./strings";

/** Astrologer Mode copy (my default, en, zh = zh-CN). */
export type AstrologerDict = {
  astroBrand: string;
  astroDashboardTitle: string;
  tabOverview: string;
  tabClients: string;
  tabReadings: string;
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
  suspendedTitle: string;
  suspendedBody: string;
  supportContact: string;
  adminContact: string;
  applyTitle: string;
  applySubtitle: string;
  applyCta: string;
  logout: string;
  lang: string;
  noTodayBookings: string;
};

export const astrologerStrings: Record<UiLocale, AstrologerDict> = {
  my: {
    astroBrand: "T1 Astro",
    astroDashboardTitle: "ဆရာ ဒက်ရှ်ဘုတ်",
    tabOverview: "ယနေ့",
    tabClients: "ကလိုင်းယင့်",
    tabReadings: "ဟောစာ / ယတြာ",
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
    clientsEmpty: "Assigned ကလိုင်းယင့် မရှိသေးပါ။",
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
    readingsTitle: "ဟောစာနှင့် ယတြာ",
    readingsEmpty: "မှတ်စု မရှိသေးပါ။",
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
    bookingsEmpty: "Booking မရှိသေးပါ။",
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
    earningsTitle: "Consultation ဝင်ငွေ",
    consultationFee: "Consultation fee",
    platformCommission: "Platform ကော်မရှင်",
    commissionValue: (pct) => `${pct}%`,
    payoutHistory: "Net payout မှတ်တမ်း",
    payoutEmpty: "Payout မရှိသေးပါ။",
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
    suspendedTitle: "အကောင့် ဆိုင်းငံ့ထားသည်",
    suspendedBody:
      "သင့် astrologer အကောင့်ကို ယာယီပိတ်ထားသည်။ Marketplace / booking မရပါ။",
    supportContact: "Support ဆက်သွယ်ရန်",
    adminContact: "Admin ဆက်သွယ်ရန်",
    applyTitle: "ဗေဒင်ဆရာ လျှောက်ထားရန်",
    applySubtitle:
      "Rejected သို့မဟုတ် မလျှောက်ရသေးပါက ဤနေရာမှ စတင်နိုင်သည် (ဖောင် နောက်မှ)။",
    applyCta: "လျှောက်လွှာ (placeholder)",
    logout: "ထွက်မည်",
    lang: "ဘာသာ",
    noTodayBookings: "ယနေ့ booking မရှိပါ။",
  },
  en: {
    astroBrand: "T1 Astro",
    astroDashboardTitle: "Astrologer dashboard",
    tabOverview: "Today",
    tabClients: "Clients",
    tabReadings: "Readings",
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
    clientsEmpty: "No assigned clients yet.",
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
    readingsEmpty: "No notes yet.",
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
    bookingsEmpty: "No bookings yet.",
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
    earningsTitle: "Consultation earnings",
    consultationFee: "Consultation fee",
    platformCommission: "Platform commission",
    commissionValue: (pct) => `${pct}%`,
    payoutHistory: "Net payout history",
    payoutEmpty: "No payouts yet.",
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
    suspendedTitle: "Account suspended",
    suspendedBody:
      "Your astrologer account is temporarily blocked. Marketplace and bookings are unavailable.",
    supportContact: "Contact support",
    adminContact: "Contact admin",
    applyTitle: "Apply as astrologer",
    applySubtitle:
      "Rejected or never applied — start here (application form later).",
    applyCta: "Application (placeholder)",
    logout: "Log out",
    lang: "Language",
    noTodayBookings: "No bookings today.",
  },
  zh: {
    astroBrand: "T1 Astro",
    astroDashboardTitle: "占星师工作台",
    tabOverview: "今日",
    tabClients: "客户",
    tabReadings: "解读 / 化解",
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
    clientsEmpty: "暂无已分配客户。",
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
    readingsEmpty: "暂无笔记。",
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
    bookingsEmpty: "暂无预约。",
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
    earningsTitle: "咨询收益",
    consultationFee: "咨询费",
    platformCommission: "平台佣金",
    commissionValue: (pct) => `${pct}%`,
    payoutHistory: "净分成记录",
    payoutEmpty: "暂无分成。",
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
    suspendedTitle: "账户已暂停",
    suspendedBody: "您的占星师账户已暂时停用。市场与预约不可用。",
    supportContact: "联系客服",
    adminContact: "联系管理员",
    applyTitle: "申请成为占星师",
    applySubtitle: "被拒或尚未申请 — 从此开始（申请表稍后接入）。",
    applyCta: "申请（占位）",
    logout: "退出登录",
    lang: "语言",
    noTodayBookings: "今日无预约。",
  },
};

export function useAstrologerCopy(locale: UiLocale): AstrologerDict {
  return astrologerStrings[locale] ?? astrologerStrings.en;
}
