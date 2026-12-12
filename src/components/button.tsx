import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View, type PressableProps } from "react-native";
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
  leading?: ReactNode; // any element shown before the title, e.g. a brand logo image
  leadingIcon?: LucideIcon;
  trailingIcon?: LucideIcon; // pinned to the right edge while the title stays centered, as in the designs
  loading?: boolean;
  className?: string; // an h-* class replaces the default height instead of fighting it
};

export function Button({
  title,
  variant = "primary",
  leading,
  leadingIcon,
  trailingIcon,
  loading,
  disabled,
  className,
  ...props
}: Props) {
  const off = !!(disabled || loading);
  const custom = className ?? "";
  const height = /(^|\s)h-/.test(custom) ? "" : "h-14";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: off, busy: !!loading }}
      disabled={off}
      className={`${height} flex-row items-center justify-center gap-3 rounded-full px-6 active:opacity-70 ${variants[variant]} ${off ? "opacity-40" : ""} ${custom}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={colors.ink} />
      ) : (
        <>
          {leading}
          {leadingIcon ? <Icon icon={leadingIcon} /> : null}
          <Text className="font-jakarta-semibold text-button text-ink">{title}</Text>
          {trailingIcon ? (
            <View pointerEvents="none" className="absolute right-6">
              <Icon icon={trailingIcon} />
            </View>
          ) : null}
        </>
      )}
    </Pressable>
  );
}
