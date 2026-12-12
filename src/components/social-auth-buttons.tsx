import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";
import type { SocialProvider } from "@/lib/auth/types";
import { Button } from "./button";

// Official Google "G" (see Google's branding guidelines). Never redraw or recolor it.
const googleLogo = require("../../assets/images/google-logo.png");

// Calls the shared auth interface, so swapping the mock for Clerk needs no change here.
export function SocialAuthButtons({ onError }: { onError?: (message: string) => void }) {
  const { signInWithProvider } = useAuth();
  const [busy, setBusy] = useState<SocialProvider | null>(null);

  const go = async (provider: SocialProvider) => {
    setBusy(provider);
    try {
      await signInWithProvider(provider); // on success the route guard moves the user to home
    } catch (e) {
      onError?.(messageFrom(e));
      setBusy(null);
    }
  };

  return (
    <View className="gap-3">
      <Button
        title="Continue with Google"
        variant="secondary"
        className="h-12"
        loading={busy === "google"}
        disabled={busy !== null}
        leading={<Image source={googleLogo} contentFit="contain" style={{ width: 20, height: 20 }} />}
        onPress={() => go("google")}
      />
      {/* Apple's official logo goes here once the asset is added (from Apple's guidelines, never redrawn). */}
      <Button
        title="Continue with Apple"
        variant="secondary"
        className="h-12"
        loading={busy === "apple"}
        disabled={busy !== null}
        onPress={() => go("apple")}
      />
    </View>
  );
}
