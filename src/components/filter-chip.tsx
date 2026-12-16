import { Pressable, Text, type PressableProps } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";

// A compact chip for filters. "yellow" is for the category row on Home, "lavender" for the Search filters.
export function FilterChip({
  label,
  selected = false,
  tone = "lavender",
  icon,
  ...props
}: Omit<PressableProps, "children"> & {
  label: string;
  selected?: boolean;
  tone?: "lavender" | "yellow";
  icon?: LucideIcon;
}) {
  const selectedBg = tone === "yellow" ? "bg-primary" : "bg-lavender";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      className={`h-10 flex-row items-center gap-2 rounded-full px-4 active:opacity-70 ${
        selected ? selectedBg : "bg-canvas"
      }`}
      {...props}
    >
      {icon ? <Icon icon={icon} size={16} /> : null}
      <Text className={`text-caption text-ink ${selected ? "font-jakarta-semibold" : "font-jakarta-medium"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
