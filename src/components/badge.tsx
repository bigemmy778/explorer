import { Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";

const tones = {
  yellow: { box: "bg-yellow-tint", text: "text-ink" },
  green: { box: "bg-success-tint", text: "text-success" },
  pink: { box: "bg-danger-tint", text: "text-danger" },
  lavender: { box: "bg-lavender-tint", text: "text-ink" },
} as const;

export function Badge({
  label,
  tone = "lavender",
  icon,
}: {
  label: string;
  tone?: keyof typeof tones;
  icon?: LucideIcon;
}) {
  return (
    <View className={`h-9 flex-row items-center gap-1.5 self-start rounded-full px-3.5 ${tones[tone].box}`}>
      {icon ? <Icon icon={icon} size={16} /> : null}
      <Text className={`font-jakarta-semibold text-caption ${tones[tone].text}`}>{label}</Text>
    </View>
  );
}
