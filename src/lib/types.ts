// The ONE interface the app uses for authentication.
// Screens only call `useAuth()` (auth-provider.tsx). The provider talks to an `AuthClient`.
// To move to Clerk: write a Clerk client that implements `AuthClient` and change one line in client.ts.

export type SocialProvider = "google" | "apple";

export type Session = { name: string; email: string };

export type SignUpInput = { name: string; email: string; password: string };
export type SignInInput = { email: string; password: string };

// Every failure is an AuthError whose `message` is safe to show to the user.
// `code` is "unverified" when the account exists but its email isn't confirmed yet.
export class AuthError extends Error {
  code?: "unverified";
  constructor(message: string, code?: "unverified") {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}

export interface AuthClient {
  /** Shown on the code screen in demo mode only. Real clients leave it out. */
  devHint?: string;
  /** Create the account and email a 6-digit code. Does NOT sign in. */
  signUp(input: SignUpInput): Promise<void>;
  /** Confirm the 6-digit code. Success returns the new session. */
  verifyEmail(input: { email: string; code: string }): Promise<Session>;
  resendCode(email: string): Promise<void>;
  /** Must refuse unverified accounts: send a new code and throw AuthError(..., "unverified"). */
  signIn(input: SignInInput): Promise<Session>;
  signInWithProvider(provider: SocialProvider): Promise<Session>;
  signOut(): Promise<void>;
}

/*
 * Clerk mapping (check Clerk's current Expo docs when wiring):
 *   signUp             -> signUp.create(...) then signUp.prepareEmailAddressVerification({ strategy: "email_code" })
 *   verifyEmail        -> signUp.attemptEmailAddressVerification({ code }) then setActive(...)
 *   resendCode         -> signUp.prepareEmailAddressVerification({ strategy: "email_code" })
 *   signIn             -> signIn.create({ identifier, password }) then setActive(...)
 *   signInWithProvider -> useSSO({ strategy: "oauth_google" | "oauth_apple" })
 *   signOut            -> signOut()
 */
