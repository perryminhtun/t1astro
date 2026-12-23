import type { UiLocale } from "./strings";

export type AdminCopy = {
  homeTitle: string;
  homeSubtitle: string;
  logout: string;
  menuApprovals: string;
  menuApproved: string;
  menuPayouts: string;
  menuOpex: string;
  menuMetrics: string;
  stackAdmin: string;
  stackApprovals: string;
  stackApproved: string;
  stackPayouts: string;
  stackOpex: string;
  stackMetrics: string;
  approvedTitle: string;
  approvedHint: string;
  searchPlaceholder: string;
  filterAll: string;
  filterActive: string;
  filterSuspended: string;
  empty: string;
  loadError: string;
  saveError: string;
  name: string;
  city: string;
  phone: string;
  experience: string;
  specialties: string;
  languages: string;
  bio: string;
  annualFeeExpiry: string;
  payoutMethodAccount: string;
  pendingPayout: string;
  status: string;
  statusActive: string;
  statusSuspended: string;
  view: string;
  edit: string;
  suspend: string;
  activate: string;
  archive: string;
  save: string;
  cancel: string;
  close: string;
  years: (n: number) => string;
  archiveTitle: string;
  archiveBody: string;
  archiveConfirm: string;
  payoutMethod: string;
  payoutAccountName: string;
  payoutAccount: string;
  mmk: string;
};

export const adminStrings: Record<UiLocale, AdminCopy> = {
  my: {
    homeTitle: "အက်ဒမင်",
    homeSubtitle: "ဗေဒင်ဆရာ အတည်ပြုခြင်း၊ စာရင်းစီမံခြင်းနှင့် ငွေပေးချေမှုများ။",
    logout: "ထွက်မည်",
    menuApprovals: "ဆရာ အတည်ပြုချက်များ",
    menuApproved: "အတည်ပြုပြီး ဆရာများ",
    menuPayouts: "အပတ်စဉ် ငွေပေးချေမှု",
    menuOpex: "ကုန်ကျစရိတ် ထည့်ရန်",
    menuMetrics: "အဓိက စာရင်းအင်း",
    stackAdmin: "အက်ဒမင်",
    stackApprovals: "ဆရာ အတည်ပြုချက်များ",
    stackApproved: "အတည်ပြုပြီး ဆရာများ",
    stackPayouts: "အပတ်စဉ် ငွေပေးချေမှု",
    stackOpex: "ကုန်ကျစရိတ် ထည့်ရန်",
    stackMetrics: "အဓိက စာရင်းအင်း",
    approvedTitle: "အတည်ပြုပြီး ဆရာများ",
    approvedHint:
      "အမည်၊ ဖုန်း သို့မဟုတ် မြို့ဖြင့် ရှာပါ။ ရပ်ဆိုင်းထားသော ဆရာသည် ဆရာများ စာရင်းမှ ချက်ချင်း ပျောက်ပါမည်။",
    searchPlaceholder: "အမည်၊ ဖုန်း၊ မြို့ ရှာရန်",
    filterAll: "အားလုံး",
    filterActive: "အသက်ဝင်",
    filterSuspended: "ရပ်ဆိုင်း",
    empty: "ကိုက်ညီသော ဆရာ မရှိပါ။",
    loadError: "ဆရာစာရင်းကို မဖွင့်နိုင်ပါ။",
    saveError: "သိမ်း၍ မရပါ။ ထပ်ကြိုးစားပါ။",
    name: "အမည်",
    city: "မြို့",
    phone: "ဖုန်း",
    experience: "အတွေ့အကြုံ",
    specialties: "အထူးပြု",
    languages: "ဘာသာစကား",
    bio: "ကိုယ်ရေးအကျဉ်း",
    annualFeeExpiry: "နှစ်စဉ်ကြေး သက်တမ်းကုန်ရက်",
    payoutMethodAccount: "ငွေလက်ခံနည်း / အကောင့်",
    pendingPayout: "စောင့်ဆိုင်း ငွေပေးချေမှု (၉၀%)",
    status: "အခြေအနေ",
    statusActive: "အသက်ဝင်",
    statusSuspended: "ရပ်ဆိုင်း",
    view: "ကြည့်ရန်",
    edit: "ပြင်ရန်",
    suspend: "ရပ်ဆိုင်းရန်",
    activate: "ပြန်ဖွင့်ရန်",
    archive: "ဖျက် / သိမ်းဆည်း",
    save: "သိမ်းမည်",
    cancel: "ပယ်ဖျက်",
    close: "ပိတ်မည်",
    years: (n) => `${n} နှစ်`,
    archiveTitle: "ဆရာကို ဖျက် / သိမ်းဆည်းမည်လား",
    archiveBody:
      "ဆရာသည် ဆရာများ စာရင်းမှ ပျောက်သွားမည်။ ငွေကြေးနှင့် ငွေပေးချေမှု မှတ်တမ်းများကို ဆက်ထားပါမည်။",
    archiveConfirm: "သိမ်းဆည်းမည်",
    payoutMethod: "ငွေလက်ခံနည်း",
    payoutAccountName: "အကောင့်အမည်",
    payoutAccount: "ငွေလက်ခံအကောင့်",
    mmk: "ကျပ်",
  },
  en: {
    homeTitle: "Admin",
    homeSubtitle:
      "Review applications, manage approved astrologers, and run payouts.",
    logout: "Log out",
    menuApprovals: "Astrologer approvals",
    menuApproved: "Approved astrologers",
    menuPayouts: "Weekly payout queue",
    menuOpex: "Opex entry",
    menuMetrics: "Key metrics",
    stackAdmin: "Admin",
    stackApprovals: "Astrologer approvals",
    stackApproved: "Approved astrologers",
    stackPayouts: "Weekly payout queue",
    stackOpex: "Opex entry",
    stackMetrics: "Key metrics",
    approvedTitle: "Approved astrologers",
    approvedHint:
      "Search by name, phone, or city. A suspended astrologer disappears from the marketplace immediately.",
    searchPlaceholder: "Search name, phone, or city",
    filterAll: "All",
    filterActive: "Active",
    filterSuspended: "Suspended",
    empty: "No matching astrologers.",
    loadError: "Could not load approved astrologers.",
    saveError: "Could not save. Try again.",
    name: "Name",
    city: "City",
    phone: "Phone",
    experience: "Experience",
    specialties: "Specialties",
    languages: "Languages",
    bio: "Bio",
    annualFeeExpiry: "Annual Fee Expiry Date",
    payoutMethodAccount: "Payout Method/Account",
    pendingPayout: "Pending Payout (90%)",
    status: "Status",
    statusActive: "Active",
    statusSuspended: "Suspended",
    view: "View",
    edit: "Edit",
    suspend: "Suspend",
    activate: "Activate",
    archive: "Delete/Archive",
    save: "Save",
    cancel: "Cancel",
    close: "Close",
    years: (n) => `${n} years`,
    archiveTitle: "Delete or archive this astrologer?",
    archiveBody:
      "The astrologer will leave the marketplace. Historical financial and payout ledger records stay in place.",
    archiveConfirm: "Archive",
    payoutMethod: "Payout method",
    payoutAccountName: "Account name",
    payoutAccount: "Payout account",
    mmk: "MMK",
  },
  zh: {
    homeTitle: "管理后台",
    homeSubtitle: "审核申请、管理已批准占卜师并处理结算。",
    logout: "退出",
    menuApprovals: "占卜师审核",
    menuApproved: "已批准占卜师",
    menuPayouts: "每周结算队列",
    menuOpex: "运营支出录入",
    menuMetrics: "关键指标",
    stackAdmin: "管理后台",
    stackApprovals: "占卜师审核",
    stackApproved: "已批准占卜师",
    stackPayouts: "每周结算队列",
    stackOpex: "运营支出录入",
    stackMetrics: "关键指标",
    approvedTitle: "已批准占卜师",
    approvedHint: "可按姓名、电话或城市搜索。停用后会立即从占卜师市场消失。",
    searchPlaceholder: "搜索姓名、电话或城市",
    filterAll: "全部",
    filterActive: "启用",
    filterSuspended: "停用",
    empty: "没有匹配的占卜师。",
    loadError: "无法加载已批准占卜师。",
    saveError: "保存失败，请重试。",
    name: "姓名",
    city: "城市",
    phone: "电话",
    experience: "经验",
    specialties: "专长",
    languages: "语言",
    bio: "简介",
    annualFeeExpiry: "年费到期日",
    payoutMethodAccount: "收款方式/账户",
    pendingPayout: "待结算（90%）",
    status: "状态",
    statusActive: "启用",
    statusSuspended: "停用",
    view: "查看",
    edit: "编辑",
    suspend: "停用",
    activate: "启用",
    archive: "删除/归档",
    save: "保存",
    cancel: "取消",
    close: "关闭",
    years: (n) => `${n} 年`,
    archiveTitle: "删除或归档该占卜师？",
    archiveBody: "该占卜师将离开市场。历史财务与结算账本记录会保留。",
    archiveConfirm: "归档",
    payoutMethod: "收款方式",
    payoutAccountName: "账户名称",
    payoutAccount: "收款账户",
    mmk: "MMK",
  },
};

export function useAdminCopy(locale: UiLocale): AdminCopy {
  return adminStrings[locale] ?? adminStrings.en;
}
