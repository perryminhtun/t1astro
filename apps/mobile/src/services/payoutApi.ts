import { getAdminAccessToken } from "@/auth/adminSession";
import { getApiBaseUrl } from "@/config/api";

export type AdminPayoutBatchRow = {
  id: string;
  weekStartDate: string;
  weekEndDate: string;
  astrologerId: string;
  displayName: string;
  totalGrossMmk: number;
  commission10pctMmk: number;
  netPayout90pctMmk: number;
  status: "payout_pending" | "paid_out";
  transferRef: string | null;
  paidAt: string | null;
  paidByAdminId: string | null;
  payoutMethod: string | null;
  payoutAccountName: string | null;
  payoutAccountNumber: string | null;
};

export type AdminPayoutQueue = {
  weekStartDate: string;
  weekEndDate: string;
  cutoff: string;
  batches: AdminPayoutBatchRow[];
};

export type AstrologerPayoutView = {
  weekStartDate: string;
  weekEndDate: string;
  cutoff: string;
  upcomingMonday: {
    status: "payout_pending";
    weekStartDate: string;
    weekEndDate: string;
    netPayout90pctMmk: number;
    estimated?: boolean;
  } | null;
  history: AdminPayoutBatchRow[];
};

async function request<T>(
  path: string,
  init?: RequestInit & { admin?: boolean; adminId?: string },
): Promise<T> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (init?.admin) {
    const token = getAdminAccessToken();
    if (token) {
      headers.authorization = `Bearer ${token}`;
    }
  }
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
  });
  const body = (await response.json().catch(() => ({}))) as T & {
    error?: string;
  };
  if (!response.ok) {
    throw new Error(body.error || `HTTP_${response.status}`);
  }
  return body;
}

export async function fetchAdminPayoutQueue(filters: {
  q?: string;
  method?: string;
  status?: string;
}) {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.method) params.set("method", filters.method);
  if (filters.status) params.set("status", filters.status);
  const suffix = params.toString() ? `?${params.toString()}` : "";
  return request<AdminPayoutQueue>(`/v1/admin/payout-batches${suffix}`, {
    admin: true,
  });
}

export async function runAdminWeeklyPayoutBatches() {
  return request<{
    weekStartDate: string;
    weekEndDate: string;
    createdCount: number;
    autoPaid: boolean;
  }>("/v1/admin/payout-batches/run", {
    method: "POST",
    admin: true,
    body: JSON.stringify({}),
  });
}

export async function markAdminPayoutPaid(
  id: string,
  transferRef: string,
  adminId: string,
) {
  return request<AdminPayoutBatchRow>(`/v1/admin/payout-batches/${id}/paid`, {
    method: "POST",
    admin: true,
    adminId,
    body: JSON.stringify({ transferRef }),
  });
}

export async function fetchAstrologerPayouts(userId: string) {
  return request<AstrologerPayoutView>(
    `/v1/astrologers/${encodeURIComponent(userId)}/payouts`,
  );
}
