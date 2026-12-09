import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";
import { colors } from "@/theme/colors";

const variants = {
  primary: "bg-primary",
  secondary: "bg-surface border border-line shadow-card",
} as const;

type Props = Omit<PressableProps, "children"> & {
  title: string;
  variant?: keyof typeof variants;
  leadingIcon?: LucideIcon;
  trailingIcon?: LucideIcon;
  loading?: boolean;
  className?: string;
};

export function Button({
  title,
  variant = "primary",
  leadingIcon,
  trailingIcon,
  loading,
  disabled,
  className,
  ...props
}: Props) {
  const off = !!(disabled || loading);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: off, busy: !!loading }}
      disabled={off}
      className={`h-14 flex-row items-center justify-center gap-3 rounded-full px-6 active:opacity-70 ${variants[variant]} ${off ? "opacity-40" : ""} ${className ?? ""}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={colors.ink} />
      ) : (
        <>
          {leadingIcon ? <Icon icon={leadingIcon} /> : null}
          <Text className="font-jakarta-semibold text-button text-ink">{title}</Text>
          {trailingIcon ? <Icon icon={trailingIcon} /> : null}
        </>
      )}
    </Pressable>
  );
}
