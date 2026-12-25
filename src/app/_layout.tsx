import "./global.css";
import { useEffect, useRef } from "react";
import { Stack, usePathname } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { ClerkProvider } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { PostHogProvider } from "posthog-react-native";
import { AuthProvider, useAuth } from "@/lib/auth/auth-provider";
import { posthog } from "@/lib/posthog";

SplashScreen.preventAutoHideAsync();

// The publishable key is meant to be public (never put the Clerk SECRET key in the app).
function requireClerkKey(): string {
  const key = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error("Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Add it to .env and restart Expo with: npx expo start -c");
  }
  return key;
}

const publishableKey = requireClerkKey();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "Outfit-Regular": require("../../assets/fonts/Outfit-Regular.ttf"),
    "Outfit-Medium": require("../../assets/fonts/Outfit-Medium.ttf"),
    "Outfit-SemiBold": require("../../assets/fonts/Outfit-SemiBold.ttf"),
    "Outfit-Bold": require("../../assets/fonts/Outfit-Bold.ttf"),
    "Outfit-ExtraBold": require("../../assets/fonts/Outfit-ExtraBold.ttf"),
    "Outfit-Black": require("../../assets/fonts/Outfit-Black.ttf"),
  });

  if (!fontsLoaded && !fontError) return null;

  // tokenCache stores Clerk's session token in the device's secure storage,
  // which is what keeps the user signed in after the app is closed.
  const appTree = (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <AuthProvider>
        <Navigator />
      </AuthProvider>
    </ClerkProvider>
  );

  // PostHog is skipped entirely when its token is not configured.
  return posthog ? (
    <PostHogProvider client={posthog} autocapture={{ captureScreens: false }}>
      {appTree}
    </PostHogProvider>
  ) : (
    appTree
  );
}

// Route guard. `index` is the anchor: when the session changes, the guarded group the user
// was in disappears, the router falls back to index, and index redirects by session.
function Navigator() {
  const { isLoaded, session } = useAuth();
  const pathname = usePathname();
  const previousPathname = useRef<string | undefined>(undefined);

  // Manual screen tracking for Expo Router, without route params that could hold personal data.
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      posthog?.screen(pathname, { previous_screen: previousPathname.current ?? null });
      previousPathname.current = pathname;
    }
  }, [pathname]);

  // Keep the splash screen up until Clerk has restored the saved session,
  // so a signed-in user never sees a flash of onboarding.
  useEffect(() => {
    if (isLoaded) SplashScreen.hideAsync();
  }, [isLoaded]);

  if (!isLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}