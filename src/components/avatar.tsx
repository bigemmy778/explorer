import { useState } from "react";
import { Text, View } from "react-native";
import { Image } from "expo-image";

// A round profile picture. Shows initials on the brand yellow when there is no photo, or when the photo
// fails to load (bad link, no network), so the avatar is never an empty circle.
export function Avatar({ name, photoUrl, size = 56 }: { name: string; photoUrl?: string | null; size?: number }) {
  const [failed, setFailed] = useState(false);
  const initial = name.trim().charAt(0).toUpperCase() || "E";
  const showPhoto = Boolean(photoUrl) && !failed;

  return (
    <View
      accessible={false}
      className="items-center justify-center overflow-hidden rounded-full bg-primary"
      style={{ width: size, height: size }}
    >
      {showPhoto ? (
        <Image
          source={{ uri: photoUrl as string }}
          style={{ width: size, height: size }}
          contentFit="cover"
          transition={150}
          onError={() => setFailed(true)}
          accessible={false}
        />
      ) : (
        <Text className="font-jakarta-extrabold text-ink" style={{ fontSize: size * 0.42 }}>
          {initial}
        </Text>
      )}
    </View>
  );
}
