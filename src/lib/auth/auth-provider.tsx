import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth as useClerkAuth, useSSO, useUser } from "@clerk/expo";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { useSignIn, useSignUp } from "@clerk/expo/legacy";
import { posthog } from "@/lib/posthog";
import { AuthError, type Session, type SignInInput, type SignUpInput, type SocialProvider } from "./types";
WebBrowser.maybeCompleteAuthSession();
// The ONLY file that talks to Clerk. Screens use `useAuth()` from here and never import Clerk,
// so a future Clerk API change only touches this file.
//
// Uses Clerk's `@clerk/expo/legacy` hooks because that is the custom-flow API Clerk documents
// for Expo. If you later move to Clerk's newer signal-based hooks, change only this file.

type Step = "sign-up" | "sign-in";

type AuthContextValue = {
  isLoaded: boolean; // false until Clerk has restored the saved session from secure storage
  session: Session | null;
  pendingEmail: string | null; // set while a 6-digit code is waiting to be entered
  signUp: (input: SignUpInput) => Promise<void>;
  /** "needs-code": Clerk wants an email code first (new device); the code screen takes over. */
  signIn: (input: SignInInput) => Promise<"signed-in" | "needs-code">;
  verifyEmail: (code: string) => Promise<void>;
  resendCode: () => Promise<void>;
  signInWithProvider: (provider: SocialProvider) => Promise<void>;
  signOut: () => Promise<void>;
  resetEmail: string | null;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (code: string, password: string) => Promise<void>;
  resendResetCode: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);


const notReady = () => new AuthError("Still loading. Please try again in a moment.");

export function AuthProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, signOut: clerkSignOut } = useClerkAuth();
  const { user } = useUser();
  const { startSSOFlow } = useSSO();
  const { isLoaded: signUpReady, signUp: clerkSignUp, setActive: activateSignUp } = useSignUp();
  const { isLoaded: signInReady, signIn: clerkSignIn, setActive: activateSignIn } = useSignIn();
  const [resetEmail, setResetEmail] = useState<string | null>(null);

  const [pending, setPending] = useState<{ email: string; step: Step } | null>(null);

  // Signed in = Clerk has a session. Clerk keeps it in secure storage, so it survives restarts.
  const session = useMemo<Session | null>(() => {
    if (!isSignedIn) return null;
    return {
      name: user?.fullName ?? user?.firstName ?? user?.primaryEmailAddress?.emailAddress ?? "Explorer",
      email: user?.primaryEmailAddress?.emailAddress ?? "",
    };
  }, [isSignedIn, user]);

  // Tie PostHog to the signed-in Clerk user: identify once per user id (covers sign-up, sign-in,
  // SSO and a restored session), and reset when they sign out so the next user starts clean.
  const identifiedUserId = useRef<string | null>(null);
  const clerkUserId = user?.id;
  const clerkEmail = user?.primaryEmailAddress?.emailAddress;
  const clerkName = user?.fullName ?? undefined;
  useEffect(() => {
    if (!isLoaded || !posthog) return;
    if (isSignedIn && clerkUserId) {
      if (identifiedUserId.current === clerkUserId) return;
      identifiedUserId.current = clerkUserId;
      const properties: Record<string, string> = {};
      if (clerkEmail) properties.email = clerkEmail;
      if (clerkName) properties.name = clerkName;
      posthog.identify(clerkUserId, properties);
    } else if (!isSignedIn && identifiedUserId.current) {
      identifiedUserId.current = null;
      posthog.reset();
    }
  }, [isLoaded, isSignedIn, clerkUserId, clerkEmail, clerkName]);

  const signUp = useCallback(
    async ({ name, email, password }: SignUpInput) => {
      if (!signUpReady) throw notReady();
      const [firstName, ...rest] = name.trim().split(/\s+/);
      await clerkSignUp.create({
        emailAddress: email.trim(),
        password,
        firstName,
        lastName: rest.join(" ") || undefined,
      });
      await clerkSignUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPending({ email: email.trim().toLowerCase(), step: "sign-up" });
    },
    [signUpReady, clerkSignUp],
  );

  const signIn = useCallback(
    async ({ email, password }: SignInInput) => {
      if (!signInReady) throw notReady();
      const result = await clerkSignIn.create({ identifier: email.trim(), password });
      const status: string = result.status ?? "";

      if (status === "complete") {
        await activateSignIn({ session: result.createdSessionId });
        posthog?.capture("user_signed_in", { method: "password" });
        posthog?.logger.info("auth sign-in completed", { method: "password" });
        return "signed-in" as const;
      }

      // New device: Clerk's "client trust" wants an email code before it lets the user in.
      if (status === "needs_client_trust" || status === "needs_second_factor") {
        const factor = result.supportedSecondFactors?.find((f) => f.strategy === "email_code");
        if (factor) {
          await clerkSignIn.prepareSecondFactor({ strategy: "email_code" });
          setPending({ email: email.trim().toLowerCase(), step: "sign-in" });
          return "needs-code" as const;
        }
      }
      throw new AuthError("We couldn't sign you in. Please try again.");
    },
    [signInReady, clerkSignIn, activateSignIn],
  );

  const verifyEmail = useCallback(
    async (code: string) => {
      if (!pending) return;
      if (pending.step === "sign-up") {
        if (!signUpReady) throw notReady();
        const result = await clerkSignUp.attemptEmailAddressVerification({ code });
        if (result.status !== "complete") {
          throw new AuthError("We couldn't finish creating your account. Please try again.");
        }
        await activateSignUp({ session: result.createdSessionId });
        posthog?.capture("user_signed_up", { method: "email_code" });
        posthog?.logger.info("auth sign-up completed", { method: "email_code" });
      } else {
        if (!signInReady) throw notReady();
        const result = await clerkSignIn.attemptSecondFactor({ strategy: "email_code", code });
        if (result.status !== "complete") {
          throw new AuthError("We couldn't sign you in. Please try again.");
        }
        await activateSignIn({ session: result.createdSessionId });
        posthog?.capture("user_signed_in", { method: "email_code" });
      }
    },
    [pending, signUpReady, signInReady, clerkSignUp, clerkSignIn, activateSignUp, activateSignIn],
  );

  const resendCode = useCallback(async () => {
    if (!pending) return;
    if (pending.step === "sign-up") {
      if (!signUpReady) throw notReady();
      await clerkSignUp.prepareEmailAddressVerification({ strategy: "email_code" });
    } else {
      if (!signInReady) throw notReady();
      await clerkSignIn.prepareSecondFactor({ strategy: "email_code" });
    }
  }, [pending, signUpReady, signInReady, clerkSignUp, clerkSignIn]);

  // Google and Apple are not connected yet (this step covers email sign-in only).
  const signInWithProvider = useCallback(
    async (provider: SocialProvider) => {
      if (provider !== "google") throw new AuthError("Apple sign-in isn't connected yet.");

      try {
        const result = await startSSOFlow({
          strategy: "oauth_google",
          redirectUrl: AuthSession.makeRedirectUri(),
        });
        const { createdSessionId, setActive, authSessionResult, signIn, signUp } = result;

        console.log("[google-sso]", {
          createdSessionId,
          authSession: authSessionResult?.type,
          signInStatus: signIn?.status,
          firstFactor: signIn?.firstFactorVerification?.status,
          firstFactorError: signIn?.firstFactorVerification?.error,
          signUpStatus: signUp?.status,
          missingFields: signUp?.missingFields,
          externalAccount: signUp?.verifications?.externalAccount?.status,
          externalError: signUp?.verifications?.externalAccount?.error,
        });

        if (createdSessionId && setActive) {
          await setActive({ session: createdSessionId });
          posthog?.capture("user_signed_in", { method: "google" });
          posthog?.logger.info("auth sign-in completed", { method: "google" });
          return;
        }
        if (authSessionResult?.type === "cancel" || authSessionResult?.type === "dismiss") return;
        throw new AuthError("We couldn't finish signing in with Google. Please try again.");
      } catch (e) {
        console.log("[google-sso error]", JSON.stringify(e, null, 2));
        throw e;
      }
    },
    [startSSOFlow],
  );

  // forgot password section

  const requestPasswordReset = useCallback(
    async (email: string) => {
      if (!signInReady) throw notReady();
      await clerkSignIn.create({ strategy: "reset_password_email_code", identifier: email.trim() });
      setResetEmail(email.trim().toLowerCase());
    },
    [signInReady, clerkSignIn],
  );

  const resendResetCode = useCallback(async () => {
    if (!resetEmail) return;
    if (!signInReady) throw notReady();
    await clerkSignIn.create({ strategy: "reset_password_email_code", identifier: resetEmail });
  }, [resetEmail, signInReady, clerkSignIn]);

  const resetPassword = useCallback(
    async (code: string, password: string) => {
      if (!signInReady) throw notReady();
      const result = await clerkSignIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code,
        password,
      });
      const status: string = result.status ?? "";
      if (status === "complete") {
        await activateSignIn({ session: result.createdSessionId });
        posthog?.capture("password_reset_completed");
        posthog?.logger.info("auth password reset completed");
        return;
      }
      if (status === "needs_second_factor") {
        posthog?.logger.warn("auth password reset blocked by unsupported second factor");
        throw new AuthError("Your account needs an extra verification step that the app doesn't support yet.");
      }
      throw new AuthError("We couldn't reset your password. Please try again.");
    },
    [signInReady, clerkSignIn, activateSignIn],
  );


  const signOut = useCallback(async () => {
    // Captured before Clerk signs out, while the event is still attributed to the user.
    posthog?.capture("user_signed_out");
    await clerkSignOut();
    setPending(null);
  }, [clerkSignOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoaded,
      session,
      pendingEmail: pending?.email ?? null,
      signUp,
      signIn,
      verifyEmail,
      resendCode,
      signInWithProvider,
      signOut,
      resetEmail,
      requestPasswordReset,
      resetPassword,
      resendResetCode,
    }),
    [isLoaded, session, pending, signUp, signIn, verifyEmail, resendCode, signInWithProvider, signOut,resetEmail,requestPasswordReset,resetPassword,resendResetCode,],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
