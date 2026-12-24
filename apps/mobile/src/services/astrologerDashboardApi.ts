import { getApiBaseUrl } from "@/config/api";
import type {
  AssignedClient,
  AstrologerBooking,
  AstrologerOwnProfile,
  PayoutHistoryRow,
  UpcomingMondayPayout,
} from "@/astrologer/types";

export type OwnDashboardResponse = {
  profile: {
    userId: string;
    displayName: string;
    publicSlug: string | null;
    phoneE164: string | null;
    email: string | null;
    cityRegion: string | null;
    bio: string;
    specialties: string[];
    languages: string[];
    experienceYears: number;
    consultationFeeMmk: number;
    commissionBp: number;
    registrationExpiresAt: string | null;
    verificationLabel: string;
    payout: AstrologerOwnProfile["payout"];
  };
  clients: AssignedClient[];
  bookings: AstrologerBooking[];
  upcomingMondayPayout: UpcomingMondayPayout | null;
  payouts: Array<{
    id: string;
    weekStartDate: string;
    weekEndDate: string;
    totalGrossMmk: number;
    commission10pctMmk: number;
    netPayout90pctMmk: number;
    status: "paid_out";
    transferRef: string | null;
  }>;
};

export type ChartClientSavePayload = {
  id?: string;
  displayName: string;
  birthDay: number;
  birthMonth: number;
  birthYear: number;
  birthTime?: string | null;
  birthPlace: string;
  latitude: number | null;
  longitude: number | null;
  lang: "my" | "en" | "zh";
  timezone?: string | null;
  notes?: string | null;
  chart?: unknown;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers as Record<string, string> | undefined),
    },
  });
  const body = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };
  if (!response.ok) {
    throw new Error(body.error || `HTTP_${response.status}`);
  }
  return body;
}

export async function fetchOwnAstrologerDashboardApi(userId: string) {
  return request<OwnDashboardResponse>(
    `/v1/astrologers/${encodeURIComponent(userId)}/dashboard`,
  );
}

export async function saveAstrologerChartClientApi(
  userId: string,
  payload: ChartClientSavePayload,
) {
  return request<{ client: AssignedClient }>(
    `/v1/astrologers/${encodeURIComponent(userId)}/clients`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function mapHistoryPayouts(
  rows: OwnDashboardResponse["payouts"],
): PayoutHistoryRow[] {
  return rows.map((row) => ({
    id: row.id,
    periodKey: `${row.weekStartDate} – ${row.weekEndDate}`,
    weekStartDate: row.weekStartDate,
    weekEndDate: row.weekEndDate,
    grossMmk: row.totalGrossMmk,
    commissionMmk: row.commission10pctMmk,
    netMmk: row.netPayout90pctMmk,
    status: "paid_out",
    transferRef: row.transferRef,
  }));
}
