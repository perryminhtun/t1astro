/**
 * Astrologer Mode DTOs (UI / mock service).
 * Scoped to the signed-in astrologer only — never investor opex or peers.
 */

export type BookingStatus =
  | "pending_payment"
  | "confirmed"
  | "completed"
  | "cancelled";

export type ReadingPeriod = "weekly" | "monthly" | "yearly";

export type RegistrationFeeStatus = "unpaid" | "paid" | "waived";

export type AstrologerOwnProfile = {
  userId: string;
  displayName: string;
  bio: string;
  specialties: string[];
  languages: Array<"my" | "en" | "zh">;
  experienceYears: number;
  consultationFeeMmk: number;
  /** Platform commission in basis points (default 1000 = 10%). */
  commissionBp: number;
  capacityLimit: number;
  currentActive: number;
  availabilityNote: string;
  bannerFeatured: boolean;
  registrationFeeStatus: RegistrationFeeStatus;
  profileCompletenessPct: number;
  verificationLabel: string;
};

export type AssignedClient = {
  id: string;
  displayName: string;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  /** Optional progressive fields. */
  birthTime: string | null;
  birthCity: string | null;
  assignedAt: string;
  assignmentSource: "auto" | "admin" | "user-choice";
};

export type AstrologerReadingNote = {
  id: string;
  clientId: string;
  clientName: string;
  period: ReadingPeriod;
  notes: string;
  remedies: string;
  warnings: string;
  dos: string;
  donts: string;
  updatedAt: string;
  sentAt: string | null;
};

export type AstrologerBooking = {
  id: string;
  clientId: string;
  clientName: string;
  slotLabel: string;
  status: BookingStatus;
  feeMmk: number;
  /** Astrologer net after commission — never shows investor ledger. */
  payoutMmk: number;
  chatThreadId: string | null;
};

export type ChatMessage = {
  id: string;
  threadId: string;
  sender: "astrologer" | "client";
  body: string;
  sentAt: string;
};

export type PayoutHistoryRow = {
  id: string;
  periodKey: string;
  grossMmk: number;
  commissionMmk: number;
  /** Net = astrologer_payout_mmk for this period. */
  netMmk: number;
  status: "pending" | "paid";
};

export type AstrologerOverview = {
  todayBookings: AstrologerBooking[];
  unreadChatCount: number;
  pendingBookingCount: number;
  currentActive: number;
  capacityLimit: number;
  /** Current month consultation payout (astrologer_payout_mmk). */
  monthPayoutMmk: number;
  bannerFeatured: boolean;
};

export type AstrologerDashboardBundle = {
  profile: AstrologerOwnProfile;
  overview: AstrologerOverview;
  clients: AssignedClient[];
  readings: AstrologerReadingNote[];
  bookings: AstrologerBooking[];
  payouts: PayoutHistoryRow[];
};

export type LoadState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "empty" }
  | { status: "ready"; data: T };
