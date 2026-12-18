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

import { DEV_AUTH_FIXTURES, type DevFixtureId } from "./devFixtures";

export type AuthSession = {
  user: AuthSessionUser;
  /** Resolved stack role (deterministic priority when multi-role). */
  primaryRole: AppRole;
  /** How the session was obtained (stub until real Google/Phone OTP). */
  authMethod: AuthMethod | "dev_fixture";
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
  /** __DEV__ only — never call in production builds. */
  signInWithDevFixture: (id: DevFixtureId) => void;
  /** Persist calculator / profile fields into the session user stub. */
  updateProfile: (patch: ProfileUpdate) => void;
  completeOnboardingStep1: () => void;
  skipOnboardingStep2: () => void;
  logout: () => void;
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

/** Default stub user returned by Google / Phone until real API exists. */
function stubServerUser(displayName: string): AuthSessionUser {
  return {
    id: `stub-${Date.now()}`,
    displayName,
    roles: ["user"],
    primaryRole: "user",
    onboardingComplete: false,
    astrologerStatus: "none",
    dobDay: null,
    dobMonth: null,
    dobYear: null,
    birthTime: null,
    birthCity: null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isReady] = useState(true);

  const signInWithGoogle = useCallback(async () => {
    // Placeholder: real flow exchanges Google token with API, then trusts
    // server-verified roles[] / primaryRole only. Google name autofills.
    setSession(toSession(stubServerUser("Google User"), "google"));
  }, []);

  const signInWithPhoneOtp = useCallback(async (_phoneE164: string) => {
    setSession(toSession(stubServerUser("Phone User"), "phone"));
  }, []);

  const signInWithDevFixture = useCallback((id: DevFixtureId) => {
    if (!__DEV__) {
      throw new Error("Dev fixtures are only available in __DEV__");
    }
    const fixture = DEV_AUTH_FIXTURES.find((f) => f.id === id);
    if (!fixture) {
      throw new Error(`Unknown fixture: ${id}`);
    }
    setSession(toSession(fixture.user, "dev_fixture"));
  }, []);

  const updateProfile = useCallback((patch: ProfileUpdate) => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        user: { ...prev.user, ...patch },
      };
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
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isReady,
      signInWithGoogle,
      signInWithPhoneOtp,
      signInWithDevFixture,
      updateProfile,
      completeOnboardingStep1,
      skipOnboardingStep2,
      logout,
    }),
    [
      session,
      isReady,
      signInWithGoogle,
      signInWithPhoneOtp,
      signInWithDevFixture,
      updateProfile,
      completeOnboardingStep1,
      skipOnboardingStep2,
      logout,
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
