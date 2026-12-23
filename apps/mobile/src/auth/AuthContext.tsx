import {
  resolvePrimaryRole,
  type AppRole,
  type AstrologerStatus,
  type AuthProvider as AuthMethod,
  type AuthSessionUser,
} from "@t1astro/shared";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { fetchUserAccountApi } from "@/services/paymentApi";

import { loginAdminWithPassword } from "./adminLogin";
import { clearAdminAccessToken, setAdminAccessToken } from "./adminSession";
import { realDisplayName } from "./displayName";
import { DEV_AUTH_FIXTURES, type DevFixtureId } from "./devFixtures";
import {
  loadUserProfile,
  mergeSavedProfile,
  profileFromSessionUser,
  saveUserProfile,
} from "./profileStorage";

export type AuthSession = {
  user: AuthSessionUser;
  /** Resolved stack role (deterministic priority when multi-role). */
  primaryRole: AppRole;
  /** How the session was obtained (stub until real Google/Phone OTP). */
  authMethod: AuthMethod | "dev_fixture" | "admin_password";
};

export type ProfileUpdate = {
  displayName?: string;
  dobDay?: number | null;
  dobMonth?: number | null;
  dobYear?: number | null;
  birthTime?: string | null;
  birthCity?: string | null;
  onboardingComplete?: boolean;
  phoneE164?: string | null;
  email?: string | null;
  /** Set after registerAstrologer → pending (or admin actions later). */
  astrologerStatus?: AstrologerStatus | null;
  roles?: AppRole[];
  primaryRole?: AppRole | null;
};

type AuthContextValue = {
  session: AuthSession | null;
  isReady: boolean;
  /**
   * Production-path stubs: pretend Google / Phone OTP succeeded with a
   * server-shaped user payload. No client-side role picker.
   */
  signInWithGoogle: () => Promise<void>;
  signInWithPhoneOtp: (phoneE164: string) => Promise<void>;
  /** Username/password checked by the API. Issues a server admin session. */
  signInWithAdminPassword: (
    username: string,
    password: string,
  ) => Promise<void>;
  /** __DEV__ only — never call in production builds. */
  signInWithDevFixture: (id: DevFixtureId) => void;
  /** Persist calculator / profile fields into the session user stub. */
  updateProfile: (patch: ProfileUpdate) => void;
  completeOnboardingStep1: () => void;
  skipOnboardingStep2: () => void;
  logout: () => void;
  /** Sign-in CTA: after login, open astrologer registration. */
  astrologerRegisterIntent: boolean;
  requestAstrologerRegister: () => void;
  clearAstrologerRegisterIntent: () => void;
  /** Promote the signed-in user onto the astrologer application path. */
  beginAstrologerApplication: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function toSession(
  user: AuthSessionUser,
  authMethod: AuthSession["authMethod"],
): AuthSession {
  return {
    user,
    primaryRole: resolvePrimaryRole(user.roles, user.primaryRole),
    authMethod,
  };
}

/** Stable stub identity until real Google / Phone auth exists. */
function stubServerUser(
  identityId: string,
  extras?: Partial<AuthSessionUser>,
): AuthSessionUser {
  return {
    id: identityId,
    displayName: "",
    roles: ["user"],
    primaryRole: "user",
    onboardingComplete: false,
    astrologerStatus: "none",
    dobDay: null,
    dobMonth: null,
    dobYear: null,
    birthTime: null,
    birthCity: null,
    ...extras,
  };
}

async function sessionWithSavedProfile(
  user: AuthSessionUser,
  authMethod: AuthSession["authMethod"],
): Promise<AuthSession> {
  const saved = await loadUserProfile(user.id);
  const merged = mergeSavedProfile(user, saved);
  const account = await fetchUserAccountApi(merged.id);
  if (!account) return toSession(merged, authMethod);
  return toSession(
    {
      ...merged,
      displayName: realDisplayName(account.displayName) || merged.displayName,
      roles: account.roles,
      primaryRole: account.primaryRole,
      astrologerStatus: account.astrologerStatus,
      email: account.email ?? merged.email,
      phoneE164: account.phoneE164 ?? merged.phoneE164,
    },
    authMethod,
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isReady] = useState(true);
  const [astrologerRegisterIntent, setAstrologerRegisterIntent] =
    useState(false);

  const signInWithGoogle = useCallback(async () => {
    // Placeholder: real flow exchanges Google token with API, then trusts
    // server-verified roles[] / primaryRole only. Do not autofill a fake name.
    clearAdminAccessToken();
    setSession(
      await sessionWithSavedProfile(
        stubServerUser("identity:google"),
        "google",
      ),
    );
  }, []);

  const signInWithPhoneOtp = useCallback(async (phoneE164: string) => {
    const identityId = `identity:phone:${phoneE164 || "unknown"}`;
    clearAdminAccessToken();
    setSession(
      await sessionWithSavedProfile(
        stubServerUser(identityId, { phoneE164: phoneE164 || null }),
        "phone",
      ),
    );
  }, []);

  const signInWithAdminPassword = useCallback(
    async (username: string, password: string) => {
      const result = await loginAdminWithPassword(username, password);
      setAdminAccessToken(result.token);
      setSession(toSession(result.user, "admin_password"));
    },
    [],
  );

  const signInWithDevFixture = useCallback((id: DevFixtureId) => {
    if (!__DEV__) {
      throw new Error("Dev fixtures are only available in __DEV__");
    }
    const fixture = DEV_AUTH_FIXTURES.find((f) => f.id === id);
    if (!fixture) {
      throw new Error(`Unknown fixture: ${id}`);
    }
    clearAdminAccessToken();
    void sessionWithSavedProfile(fixture.user, "dev_fixture").then(setSession);
  }, []);

  const updateProfile = useCallback((patch: ProfileUpdate) => {
    setSession((prev) => {
      if (!prev) return prev;
      const nextUser = {
        ...prev.user,
        ...patch,
        displayName:
          patch.displayName !== undefined
            ? realDisplayName(patch.displayName)
            : realDisplayName(prev.user.displayName),
      };
      void saveUserProfile(prev.user.id, profileFromSessionUser(nextUser));
      return toSession(nextUser, prev.authMethod);
    });
  }, []);

  const completeOnboardingStep1 = useCallback(() => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        user: { ...prev.user, onboardingComplete: true },
      };
    });
  }, []);

  const skipOnboardingStep2 = useCallback(() => {
    // Step 2 is optional; calculator home already collects time/city collapsed.
  }, []);

  const logout = useCallback(() => {
    clearAdminAccessToken();
    setSession(null);
    setAstrologerRegisterIntent(false);
  }, []);

  const requestAstrologerRegister = useCallback(() => {
    setAstrologerRegisterIntent(true);
  }, []);

  const clearAstrologerRegisterIntent = useCallback(() => {
    setAstrologerRegisterIntent(false);
  }, []);

  const beginAstrologerApplication = useCallback(() => {
    setAstrologerRegisterIntent(false);
    setSession((prev) => {
      if (!prev) return prev;
      const status = prev.user.astrologerStatus ?? "none";
      if (status === "approved" || status === "pending" || status === "suspended") {
        return prev;
      }
      const roles = prev.user.roles.includes("astrologer")
        ? prev.user.roles
        : ([...prev.user.roles, "astrologer"] as AppRole[]);
      return toSession(
        {
          ...prev.user,
          roles,
          primaryRole: "astrologer",
          astrologerStatus: status === "rejected" ? "rejected" : "none",
        },
        prev.authMethod,
      );
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isReady,
      signInWithGoogle,
      signInWithPhoneOtp,
      signInWithAdminPassword,
      signInWithDevFixture,
      updateProfile,
      completeOnboardingStep1,
      skipOnboardingStep2,
      logout,
      astrologerRegisterIntent,
      requestAstrologerRegister,
      clearAstrologerRegisterIntent,
      beginAstrologerApplication,
    }),
    [
      session,
      isReady,
      signInWithGoogle,
      signInWithPhoneOtp,
      signInWithAdminPassword,
      signInWithDevFixture,
      updateProfile,
      completeOnboardingStep1,
      skipOnboardingStep2,
      logout,
      astrologerRegisterIntent,
      requestAstrologerRegister,
      clearAstrologerRegisterIntent,
      beginAstrologerApplication,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
