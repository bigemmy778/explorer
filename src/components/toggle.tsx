import { Pressable, View } from "react-native";

// Custom switch to match the design (yellow when on).
export function Toggle({
  value,
  onValueChange,
  label,
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      className={`h-9 w-15 flex-row items-center rounded-full p-0.5 ${
        value ? "justify-end bg-primary" : "justify-start bg-line"
      }`}
    >
      <View className="size-8 rounded-full bg-surface shadow-card" />
    </Pressable>
  );
}
