import { Pressable, Text, type PressableProps } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";

// tone "lavender": plain text filters (Cabins, Under $300). tone "yellow": category chips with an icon.
export function Chip({
  label,
  selected = false,
  tone = "lavender",
  icon,
  className,
  ...props
}: Omit<PressableProps, "children"> & {
  label: string;
  selected?: boolean;
  tone?: "lavender" | "yellow";
  icon?: LucideIcon;
  className?: string;
}) {
  const selectedBg = tone === "yellow" ? "bg-primary" : "bg-lavender";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      className={`h-12 flex-row items-center gap-2 rounded-full px-5 active:opacity-70 ${
        selected ? selectedBg : "bg-canvas"
      } ${className ?? ""}`}
      {...props}
    >
      {icon ? <Icon icon={icon} size={18} /> : null}
      <Text className={`text-body text-ink ${selected ? "font-jakarta-semibold" : "font-jakarta-medium"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
