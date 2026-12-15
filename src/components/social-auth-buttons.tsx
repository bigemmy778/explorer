import { useState } from "react";
import { Image as RNImage, View } from "react-native";
import { Image } from "expo-image";
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";
import type { SocialProvider } from "@/lib/auth/types";
import { Button } from "./button";

// Official logos only (Google branding guidelines, Apple Design Resources). Never redraw or recolor them.
const googleLogo = require("../../assets/images/google-logo.png");
const appleLogo = require("../../assets/images/appleLogo.png");

// Apple's PNG is made for a 44pt button: the logo height must match the button height.
const APPLE_BUTTON_HEIGHT = 44;
const appleAsset = RNImage.resolveAssetSource(appleLogo);
// Fall back to a square if the size can't be read, so the logo still shows.
const appleLogoWidth =
  appleAsset?.width && appleAsset?.height
    ? (APPLE_BUTTON_HEIGHT * appleAsset.width) / appleAsset.height
    : APPLE_BUTTON_HEIGHT;
    
export function SocialAuthButtons({ onError }: { onError?: (message: string) => void }) {
  const { signInWithProvider } = useAuth();
  const [busy, setBusy] = useState<SocialProvider | null>(null);

  const go = async (provider: SocialProvider) => {
    setBusy(provider);
    try {
      await signInWithProvider(provider); // on success the route guard moves the user to home
    } catch (e) {
      onError?.(messageFrom(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View className="gap-3">
      <Button
        title="Continue with Google"
        variant="secondary"
        className="h-11"
        loading={busy === "google"}
        disabled={busy !== null}
        leading={<Image source={googleLogo} contentFit="contain" style={{ width: 20, height: 20 }} />}
        onPress={() => go("google")}
      />
      <Button
        title="Continue with Apple"
        variant="secondary"
        className="h-11"
        loading={busy === "apple"}
        disabled={busy !== null}
        leading={
          <Image
            source={appleLogo}
            contentFit="contain"
            style={{ width: appleLogoWidth, height: APPLE_BUTTON_HEIGHT, marginLeft: -12 }}
          />
        }
        onPress={() => go("apple")}
      />
    </View>
  );
}