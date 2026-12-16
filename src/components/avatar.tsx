import { Text, View } from "react-native";

// Initials on the brand yellow. Swap for a photo when profiles have pictures.
export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  const initial = name.trim().charAt(0).toUpperCase() || "E";
  return (
    <View
      accessible={false}
      className="items-center justify-center rounded-full bg-primary"
      style={{ width: size, height: size }}
    >
      <Text className="font-jakarta-extrabold text-ink" style={{ fontSize: size * 0.42 }}>
        {initial}
      </Text>
    </View>
  );
}
