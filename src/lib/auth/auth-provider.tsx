import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { authClient } from "./client";
import { AuthError, type Session, type SignInInput, type SignUpInput, type SocialProvider } from "./types";

// What every screen sees. The session lives in memory and resets on reload (Clerk will persist it).
type AuthContextValue = {
  session: Session | null;
  pendingEmail: string | null; // set after sign-up, until the code is confirmed
  devHint?: string;
  signUp: (input: SignUpInput) => Promise<void>;
  verifyEmail: (code: string) => Promise<void>;
  resendCode: () => Promise<void>;
  signIn: (input: SignInInput) => Promise<void>;
  signInWithProvider: (provider: SocialProvider) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const signUp = useCallback(async (input: SignUpInput) => {
    await authClient.signUp(input);
    setPendingEmail(input.email.trim().toLowerCase());
  }, []);

  const verifyEmail = useCallback(
    async (code: string) => {
      if (!pendingEmail) return;
      setSession(await authClient.verifyEmail({ email: pendingEmail, code }));
    },
    [pendingEmail],
  );

  const resendCode = useCallback(async () => {
    if (pendingEmail) await authClient.resendCode(pendingEmail);
  }, [pendingEmail]);

  // A session is only ever set by a verified sign-in. An unverified account gets a new code
  // and is parked on the code screen (pendingEmail) instead, and the error is passed on.
  const signIn = useCallback(async (input: SignInInput) => {
    try {
      setSession(await authClient.signIn(input));
    } catch (e) {
      if (e instanceof AuthError && e.code === "unverified") setPendingEmail(input.email.trim().toLowerCase());
      throw e;
    }
  }, []);

  const signInWithProvider = useCallback(
    async (provider: SocialProvider) => setSession(await authClient.signInWithProvider(provider)),
    [],
  );

  const signOut = useCallback(async () => {
    await authClient.signOut();
    setSession(null);
    setPendingEmail(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      pendingEmail,
      devHint: authClient.devHint,
      signUp,
      verifyEmail,
      resendCode,
      signIn,
      signInWithProvider,
      signOut,
    }),
    [session, pendingEmail, signUp, verifyEmail, resendCode, signIn, signInWithProvider, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
