import { useState, type ReactNode } from "react";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";
import { Eye, EyeOff, type LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";
import { colors } from "@/theme/colors";

export function TextField({
  icon,
  trailing,
  secureTextEntry,
  className,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & {
  icon?: LucideIcon;
  trailing?: ReactNode;
  className?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);

  return (
    <View
      className={`h-14 flex-row items-center gap-3 rounded-input border-2 px-4 ${
        focused ? "border-lavender bg-lavender-tint" : "border-transparent bg-canvas"
      } ${className ?? ""}`}
    >
      {icon ? <Icon icon={icon} /> : null}
      <TextInput
        className="flex-1 font-jakarta-medium text-body text-ink"
        placeholderTextColor={colors.muted}
        secureTextEntry={hidden}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...props}
      />
      {secureTextEntry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={hidden ? "Show password" : "Hide password"}
          hitSlop={12}
          onPress={() => setHidden((h) => !h)}
        >
          <Icon icon={hidden ? EyeOff : Eye} />
        </Pressable>
      ) : (
        trailing
      )}
    </View>
  );
}
