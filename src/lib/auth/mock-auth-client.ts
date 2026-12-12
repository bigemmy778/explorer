import { AuthError, type AuthClient, type Session } from "./types";

// MOCK. An account can only get a session after its email is verified. Rules:
//   sign-up   taken@example.com or demo@example.com (already verified) -> "That email is already in use."
//             any other new email                                      -> account created UNVERIFIED, code sent
//   code      424242 verifies and signs in; anything else              -> "That code isn't right. ..."
//   sign-in   demo@example.com / password123                           -> works (pre-verified demo account)
//             unknown email or wrong password (e.g. wrong@example.com) -> "Email or password is incorrect."
//             account that never entered its code                      -> new code sent, sent to the code screen
//   Google / Apple                                                     -> the provider verified the email; "Explorer Guest"
// Accounts live in memory and reset on reload.
export const MOCK_CODE = "424242";
export const TAKEN_EMAIL = "taken@example.com";
export const DEMO_EMAIL = "demo@example.com";
export const DEMO_PASSWORD = "password123";

type Account = { name: string; password: string; verified: boolean };

const accounts = new Map<string, Account>([
  [TAKEN_EMAIL, { name: "Taken User", password: "password123", verified: true }],
  [DEMO_EMAIL, { name: "Demo User", password: DEMO_PASSWORD, verified: true }],
]);

const wait = (ms = 800) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const clean = (email: string) => email.trim().toLowerCase();
const sendCode = (email: string) => console.log(`[mock-auth] verification code for ${email}: ${MOCK_CODE}`);

export const mockAuthClient: AuthClient = {
  devHint: `Demo mode: use code ${MOCK_CODE}.`,

  async signUp({ name, email, password }) {
    await wait();
    const key = clean(email);
    if (accounts.get(key)?.verified) throw new AuthError("That email is already in use.");
    // A never-verified account may sign up again: it is simply replaced.
    accounts.set(key, { name: name.trim(), password, verified: false });
    sendCode(key);
  },

  async verifyEmail({ email, code }): Promise<Session> {
    await wait();
    const key = clean(email);
    const account = accounts.get(key);
    if (!account) throw new AuthError("We couldn't find that sign-up. Please start again.");
    if (code !== MOCK_CODE) throw new AuthError("That code isn't right. Check the email and try again.");
    account.verified = true;
    return { name: account.name, email: key };
  },

  async resendCode(email) {
    await wait(500);
    sendCode(clean(email));
  },

  async signIn({ email, password }): Promise<Session> {
    await wait();
    const key = clean(email);
    const account = accounts.get(key);
    // Same message for "no account" and "wrong password" so we don't reveal which emails exist.
    if (!account || account.password !== password) throw new AuthError("Email or password is incorrect.");
    if (!account.verified) {
      sendCode(key);
      throw new AuthError("Please confirm your email first. We sent you a new code.", "unverified");
    }
    return { name: account.name, email: key };
  },

  async signInWithProvider(provider): Promise<Session> {
    await wait();
    return { name: "Explorer Guest", email: `guest@${provider}.example.com` };
  },

  async signOut() {
    await wait(300);
  },
};
