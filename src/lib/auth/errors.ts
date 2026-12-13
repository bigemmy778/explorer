import { AuthError } from "./types";

// Turns anything thrown into a message that is safe to show on screen.
// Clerk errors carry an `errors` array; its first entry has the human-readable text.
export function messageFrom(error: unknown): string {
  if (error instanceof AuthError) return error.message;
  const first = (error as { errors?: { longMessage?: string; message?: string }[] } | null)?.errors?.[0];
  if (first) return first.longMessage ?? first.message ?? "Something went wrong. Please try again.";
  return "Something went wrong. Please try again.";
}
