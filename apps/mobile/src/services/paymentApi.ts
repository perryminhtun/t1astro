import { getAdminAccessToken } from "@/auth/adminSession";
import { getApiBaseUrl } from "@/config/api";
import type { PaymentSlip } from "@/payments/slip";

export type SubscriptionPlan = "monthly" | "yearly";
export type PaymentMethod = "kbzpay" | "wavepay" | "ayapay" | "mmqr";

export type RegistrationSubmitPayload = {
  userId: string;
  displayName: string;
  phoneE164: string;
  email: string;
  cityRegion: string;
  bio: string;
  specialties: string[];
  languages: string[];
  experienceYears: number;
  payoutMethod: string;
  payoutAccountName: string;
  payoutAccountNumber: string;
  paymentMethod: PaymentMethod;
  paymentTransactionId: string;
  paymentSlip: Pick<PaymentSlip, "mimeType" | "base64">;
  acceptedTermsAndCommission: boolean;
};

export type SubscriptionSubmitPayload = {
  userId: string;
  plan: SubscriptionPlan;
  paymentMethod: PaymentMethod;
  paymentTransactionId: string;
  paymentSlip: Pick<PaymentSlip, "mimeType" | "base64">;
};

export type UserSubscriptionStatus = {
  planBadge: "Free" | "Premium";
  premium: boolean;
  pendingVerification: boolean;
  latest: {
    plan: SubscriptionPlan;
    status: string;
    amountMmk: number;
  } | null;
};

async function request<T>(
  path: string,
  init?: RequestInit & { admin?: boolean },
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

export async function submitAstrologerRegistrationApi(
  payload: RegistrationSubmitPayload,
) {
  return request<{
    id: string;
    status: "pending";
    paymentStatus: "pending_verification";
    receivingWallet: string;
  }>("/v1/astrologer-registrations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchAstrologerRegistrationApi(userId: string) {
  try {
    return await request<{
      id: string;
      status: string;
      paymentStatus: string;
      displayName: string;
      listed?: boolean;
      active?: boolean;
    }>(`/v1/astrologer-registrations/${encodeURIComponent(userId)}`);
  } catch {
    return null;
  }
}

export type PublicAstrologerListResponse = {
  astrologers: Array<{
    id: string;
    userId: string;
    name: string;
    publicSlug: string | null;
    verified: boolean;
    specialties: string[];
    experienceYears: number;
    languages: Array<"my" | "en" | "zh">;
    rating: number;
    reviewCount: number;
    sessionPriceMmk: number;
    badges: Array<"featured" | "boosted">;
    status: "approved";
    listed: boolean;
    active: boolean;
    registrationExpiresAt: string;
  }>;
};

export async function fetchPublicAstrologersApi() {
  return request<PublicAstrologerListResponse>("/v1/astrologers");
}

export type UserAccountApi = {
  userId: string;
  email: string | null;
  phoneE164: string | null;
  displayName: string;
  roles: Array<"user" | "astrologer" | "investor" | "admin">;
  primaryRole: "user" | "astrologer" | "investor" | "admin";
  astrologerStatus: "none" | "pending" | "approved" | "rejected" | "suspended";
  listed: boolean;
  active: boolean;
};

export async function fetchUserAccountApi(userId: string) {
  try {
    return await request<UserAccountApi>(
      `/v1/users/${encodeURIComponent(userId)}`,
    );
  } catch {
    return null;
  }
}

export async function submitSubscriptionApi(payload: SubscriptionSubmitPayload) {
  return request<{
    id: string;
    status: "pending_verification";
    amountMmk: number;
  }>("/v1/subscriptions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchUserSubscriptionApi(
  userId: string,
): Promise<UserSubscriptionStatus> {
  try {
    return await request<UserSubscriptionStatus>(
      `/v1/subscriptions/${encodeURIComponent(userId)}`,
    );
  } catch {
    return {
      planBadge: "Free",
      premium: false,
      pendingVerification: false,
      latest: null,
    };
  }
}

export type AdminRegistrationRow = {
  id: string;
  userId: string;
  displayName: string;
  cityRegion: string;
  paymentTransactionId: string;
  paymentMethod: string;
  registrationFeeMmk: number;
  paymentSlip?: { mimeType: string; base64: string };
};

export type AdminSubscriptionRow = {
  id: string;
  userId: string;
  plan: SubscriptionPlan;
  amountMmk: number;
  paymentTransactionId: string;
  paymentMethod: string;
  paymentSlip?: { mimeType: string; base64: string };
};

export async function fetchPendingRegistrationsAdmin() {
  return request<{ applications: AdminRegistrationRow[] }>(
    "/v1/admin/astrologer-registrations",
    { admin: true },
  );
}

export async function reviewRegistrationAdmin(
  id: string,
  decision: "approved" | "rejected",
) {
  return request(`/v1/admin/astrologer-registrations/${id}/review`, {
    method: "POST",
    admin: true,
    body: JSON.stringify({ decision }),
  });
}

export async function fetchPendingSubscriptionsAdmin() {
  return request<{ subscriptions: AdminSubscriptionRow[] }>(
    "/v1/admin/subscriptions",
    { admin: true },
  );
}

export async function reviewSubscriptionAdmin(
  id: string,
  decision: "verified" | "rejected",
) {
  return request(`/v1/admin/subscriptions/${id}/review`, {
    method: "POST",
    admin: true,
    body: JSON.stringify({ decision }),
  });
}
