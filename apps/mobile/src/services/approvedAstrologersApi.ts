import { getAdminAccessToken } from "@/auth/adminSession";
import { getApiBaseUrl } from "@/config/api";

export type ApprovedAstrologerStatusFilter = "all" | "active" | "suspended";

export type ApprovedAstrologerRow = {
  id: string;
  userId: string;
  displayName: string;
  phoneE164: string | null;
  email: string | null;
  cityRegion: string;
  experienceYears: number;
  specialties: string[];
  languages: string[];
  bio: string;
  payoutMethod: string;
  payoutAccountName: string;
  payoutAccountNumber: string;
  payoutAccount: string;
  annualFeeExpiryDate: string | null;
  pendingPayout90pctMmk: number;
  listingStatus: "active" | "suspended";
  status: string;
  listed: boolean;
  active: boolean;
};

export type ApprovedAstrologerEdit = {
  displayName: string;
  phone: string;
  city: string;
  experienceYears: number;
  specialties: string[];
  languages: string[];
  bio: string;
  payoutAccount: {
    payoutMethod: string;
    payoutAccountName: string;
    payoutAccountNumber: string;
  };
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  const token = getAdminAccessToken();
  if (token) headers.authorization = `Bearer ${token}`;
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

export async function fetchApprovedAstrologers(query: {
  q?: string;
  status?: ApprovedAstrologerStatusFilter;
}) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  const suffix = params.toString() ? `?${params.toString()}` : "";
  return request<{ astrologers: ApprovedAstrologerRow[] }>(
    `/v1/admin/approved-astrologers${suffix}`,
  );
}

export async function fetchApprovedAstrologer(id: string) {
  return request<ApprovedAstrologerRow>(`/v1/admin/approved-astrologers/${id}`);
}

export async function editApprovedAstrologer(
  id: string,
  payload: ApprovedAstrologerEdit,
) {
  return request<ApprovedAstrologerRow>(`/v1/admin/approved-astrologers/${id}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function setApprovedAstrologerStatus(
  id: string,
  status: "active" | "suspended",
) {
  return request<ApprovedAstrologerRow>(
    `/v1/admin/approved-astrologers/${id}/status`,
    {
      method: "POST",
      body: JSON.stringify({ status }),
    },
  );
}

export async function archiveApprovedAstrologer(id: string) {
  return request<{ id: string; archived: boolean; payoutRecordsKept: boolean }>(
    `/v1/admin/approved-astrologers/${id}/archive`,
    {
      method: "POST",
      body: JSON.stringify({ status: "archived" }),
    },
  );
}
