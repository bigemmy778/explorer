import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Image } from "expo-image";
import { Home } from "lucide-react-native";
import { colors } from "@/theme/colors";

// A stay photo that fades in, and falls back to a calm lavender tile if the photo can't load.
// Size and rounding come from `className` (e.g. "h-[300px]" or "size-28 rounded-2xl").
export function StayImage({ uri, alt, className }: { uri: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <View className={`items-center justify-center overflow-hidden bg-lavender-tint ${className ?? ""}`}>
      {failed ? (
        <Home size={28} color={colors.lavender} strokeWidth={2} accessible={false} />
      ) : (
        <Image
          source={{ uri }}
          alt={alt}
          contentFit="cover"
          transition={300}
          onError={() => setFailed(true)}
          style={StyleSheet.absoluteFill}
        />
      )}
    </View>
  );
}
