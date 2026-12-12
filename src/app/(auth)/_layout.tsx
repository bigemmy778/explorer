import { Stack } from "expo-router";

// Guest-only screens: onboarding, sign-in, sign-up, verify-email. Each draws its own header.
export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
