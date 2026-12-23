import type {
  AstrologerBooking,
  AstrologerDashboardBundle,
  AstrologerOwnProfile,
  AstrologerReadingNote,
  AssignedClient,
  ChatMessage,
  PayoutHistoryRow,
} from "./types";
import { REGISTRATION_RENEW_WINDOW_DAYS } from "./types";

/** Mock identity for approved fixture `dev-ast-ok`. */
export const MOCK_ASTROLOGER_USER_ID = "dev-ast-ok";

function daysFromNow(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

function isNearExpiry(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  const ms = Date.parse(expiresAt) - Date.now();
  if (Number.isNaN(ms) || ms <= 0) return true;
  return ms <= REGISTRATION_RENEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

const PROFILE: AstrologerOwnProfile = {
  userId: MOCK_ASTROLOGER_USER_ID,
  displayName: "Saya Approved",
  publicSlug: "saya-approved",
  phoneE164: "+959781234567",
  email: "saya.approved@example.com",
  cityRegion: "Yangon",
  avatarUrl: null,
  bio: "မြန်မာရိုးရာ ဗေဒင်နှင့် KP အခြေခံ ဟောစာ — အချစ်၊ အလုပ်၊ ယတြာ။",
  specialties: ["love", "career", "remedies"],
  languages: ["my", "en"],
  experienceYears: 12,
  proofNotes: null,
  consultationFeeMmk: 45000,
  commissionBp: 1000,
  capacityLimit: 20,
  currentActive: 8,
  availabilityNote: "Mon–Sat · 10:00–18:00 (Asia/Yangon)",
  bannerFeatured: true,
  registrationFeeStatus: "paid",
  registrationFeeMmk: 10000,
  registrationPaidAt: "2026-01-15T00:00:00.000Z",
  /** Within renew window so Overview shows Renew banner in demos. */
  registrationExpiresAt: daysFromNow(14),
  profileCompletenessPct: 92,
  verificationLabel: "verified",
  payout: {
    method: "kbzpay",
    accountName: "Saya Approved",
    accountNumber: "09xxxxxxxxx",
    qrUrl: null,
    verified: false,
  },
};

const CLIENTS: AssignedClient[] = [
  {
    id: "cli-1",
    displayName: "Hla Hla",
    birthDay: 12,
    birthMonth: 5,
    birthYear: 1992,
    birthTime: "08:30",
    birthCity: "Yangon",
    preferredLang: "my",
    assignedAt: "2026-02-01",
    assignmentSource: "user-choice",
  },
  {
    id: "cli-2",
    displayName: "Ko Min",
    birthDay: 3,
    birthMonth: 11,
    birthYear: 1988,
    birthTime: null,
    birthCity: null,
    preferredLang: "en",
    assignedAt: "2026-02-10",
    assignmentSource: "admin",
  },
  {
    id: "cli-3",
    displayName: "Su Su",
    birthDay: 21,
    birthMonth: 1,
    birthYear: 2001,
    birthTime: "14:15",
    birthCity: "Mandalay",
    preferredLang: "zh",
    assignedAt: "2026-03-01",
    assignmentSource: "auto",
  },
];

const BOOKINGS: AstrologerBooking[] = [
  {
    id: "bk-today-1",
    clientId: "cli-1",
    clientName: "Hla Hla",
    slotLabel: "Today · 11:00",
    status: "confirmed",
    feeMmk: 45000,
    payoutMmk: 40500,
    chatThreadId: "th-1",
  },
  {
    id: "bk-today-2",
    clientId: "cli-3",
    clientName: "Su Su",
    slotLabel: "Today · 15:30",
    status: "pending_verification",
    feeMmk: 45000,
    payoutMmk: 40500,
    chatThreadId: null,
  },
  {
    id: "bk-2",
    clientId: "cli-2",
    clientName: "Ko Min",
    slotLabel: "Thu · 10:00",
    status: "confirmed",
    feeMmk: 45000,
    payoutMmk: 40500,
    chatThreadId: "th-2",
  },
  {
    id: "bk-3",
    clientId: "cli-1",
    clientName: "Hla Hla",
    slotLabel: "Last week",
    status: "completed",
    feeMmk: 45000,
    payoutMmk: 40500,
    chatThreadId: "th-1",
  },
  {
    id: "bk-4",
    clientId: "cli-2",
    clientName: "Ko Min",
    slotLabel: "Mon · 16:00",
    status: "cancelled",
    feeMmk: 45000,
    payoutMmk: 0,
    chatThreadId: null,
  },
];

const READINGS: AstrologerReadingNote[] = [
  {
    id: "rd-1",
    clientId: "cli-1",
    clientName: "Hla Hla",
    period: "weekly",
    notes: "ဤအပတ် အလုပ်အကိုင်အခွင့်အလမ်း ပွင့်သည်။",
    remedies: "ဗုဒ္ဓဟူးနေ့ ဖြူရောင်အဝတ် ဝတ်ဆင်။",
    warnings: "ငွေချေးငှားခြင်း ရှောင်ပါ။",
    dos: "မနက်စာစောစား၊ အစည်းအဝေး မတိုင်မီ တိတ်တဆိတ် ထိုင်ပါ။",
    donts: "ညဉ့်နက်မှ ဆုံးဖြတ်ချက်မချပါနှင့်။",
    updatedAt: "2026-03-15T08:00:00+06:30",
    sentAt: "2026-03-15T09:00:00+06:30",
  },
  {
    id: "rd-2",
    clientId: "cli-3",
    clientName: "Su Su",
    period: "monthly",
    notes: "ဤလ မိသားစု ဆက်ဆံရေး တည်ငြိမ်။",
    remedies: "အိမ်အရှေ့ဘက် အလင်းတိုး။",
    warnings: "",
    dos: "စာချုပ်ကို သောကြာနေ့ လက်မှတ်ထိုး။",
    donts: "ကျန်းမာရေး စမ်းသပ်မှု မရပ်နားပါနှင့်။",
    updatedAt: "2026-03-10T12:00:00+06:30",
    sentAt: null,
  },
];

const PAYOUTS: PayoutHistoryRow[] = [
  {
    id: "po-1",
    periodKey: "2026-03",
    grossMmk: 180000,
    commissionMmk: 18000,
    netMmk: 162000,
    status: "pending",
  },
  {
    id: "po-2",
    periodKey: "2026-02",
    grossMmk: 225000,
    commissionMmk: 22500,
    netMmk: 202500,
    status: "paid",
  },
];

export const CHAT_MESSAGES: Record<string, ChatMessage[]> = {
  "th-1": [
    {
      id: "m1",
      threadId: "th-1",
      sender: "client",
      body: "Saya, ဒီအပတ် reading ရပါပြီလား။",
      sentAt: "2026-03-15T10:00:00+06:30",
      originalText: "Saya, ဒီအပတ် reading ရပါပြီလား။",
      originalLang: "my",
      translatedText: null,
      translatedLang: null,
    },
    {
      id: "m2",
      threadId: "th-1",
      sender: "astrologer",
      body: "ပို့ပြီးပါပြီ — ယတြာလည်း ဖတ်ကြည့်ပါ။",
      sentAt: "2026-03-15T10:05:00+06:30",
      originalText: "ပို့ပြီးပါပြီ — ယတြာလည်း ဖတ်ကြည့်ပါ။",
      originalLang: "my",
      translatedText: null,
      translatedLang: null,
    },
  ],
  "th-2": [
    {
      id: "m3",
      threadId: "th-2",
      sender: "client",
      body: "Booking confirmed — see you Thursday.",
      sentAt: "2026-03-14T18:00:00+06:30",
      originalText: "Booking confirmed — see you Thursday.",
      originalLang: "en",
      translatedText: null,
      translatedLang: null,
    },
  ],
};

/** Pending-application snapshot for status guard UI. */
export const PENDING_APPLICATION = {
  verification: "documents_submitted" as const,
  profileCompletenessPct: 100,
  registrationFeeStatus: "paid" as const,
  approvalStatus: "pending" as const,
  submittedAt: "2026-03-01",
  supportEmail: "support@t1system.uk",
};

export const SUSPENDED_NOTICE = {
  reasonKey: "policy_review" as const,
  supportEmail: "support@t1system.uk",
  adminContact: "admin@t1astro.com",
};

export function buildDashboardBundle(
  astrologerUserId: string,
): AstrologerDashboardBundle | null {
  // Security: only the mock owner gets data; other IDs see empty.
  if (astrologerUserId !== MOCK_ASTROLOGER_USER_ID) {
    return null;
  }

  const todayBookings = BOOKINGS.filter((b) => b.slotLabel.startsWith("Today"));
  const unreadChatCount = 1;
  const pendingBookingCount = BOOKINGS.filter(
    (b) => b.status === "pending_verification",
  ).length;

  return {
    profile: PROFILE,
    overview: {
      todayBookings,
      unreadChatCount,
      pendingBookingCount,
      currentActive: PROFILE.currentActive,
      capacityLimit: PROFILE.capacityLimit,
      monthPayoutMmk: PAYOUTS[0]!.netMmk,
      bannerFeatured: PROFILE.bannerFeatured,
      registrationExpiresAt: PROFILE.registrationExpiresAt,
      registrationNearExpiry: isNearExpiry(PROFILE.registrationExpiresAt),
    },
    clients: CLIENTS,
    readings: READINGS,
    bookings: BOOKINGS,
    payouts: PAYOUTS,
    upcomingMondayPayout: null,
  };
}
