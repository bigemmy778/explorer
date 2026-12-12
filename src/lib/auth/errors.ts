import { AuthError } from "./types";

// Turns anything thrown into a message that is safe to show on screen.
export function messageFrom(error: unknown): string {
  return error instanceof AuthError ? error.message : "Something went wrong. Please try again.";
}
