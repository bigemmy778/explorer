// Shared auth types. The real work lives in auth-provider.tsx, the ONLY file that imports Clerk.

export type SocialProvider = "google" | "apple";

export type Session = { name: string; email: string };

export type SignUpInput = { name: string; email: string; password: string };
export type SignInInput = { email: string; password: string };

// An error whose `message` is safe to show to the user.
export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}
