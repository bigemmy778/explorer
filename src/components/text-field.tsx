import React, { useRef, useState, type ReactNode } from "react";
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native";
import { Eye, EyeOff, type LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";
import { colors } from "@/theme/colors";

// With `label`, the label sits above the input inside the same box (as in the sign-up design).
// Without it, it is the plain single-line field used for search.
export function TextField({
  icon,
  label,
  trailing,
  secureTextEntry,
  className,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & {
  icon?: LucideIcon;
  label?: string;
  trailing?: ReactNode;
  className?: string;
}) {
  // Typed from the component itself (not `TextInput`) so it matches the ref type
  // React Native's TextInput expects; tapping anywhere on the field focuses it.
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);

  return (
    <Pressable
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      className={`flex-row items-center gap-3 rounded-input border-2 px-4 ${
        label ? "min-h-[72px] py-2" : "h-14"
      } ${focused ? "border-lavender bg-lavender-tint" : "border-transparent bg-canvas"} ${className ?? ""}`}
    >
      {icon ? <Icon icon={icon} /> : null}
      <View className="flex-1">
        {label ? <Text className="font-jakarta-semibold text-xs text-ink">{label}</Text> : null}
        <TextInput
          ref={inputRef}
          accessibilityLabel={props.accessibilityLabel ?? label}
          className="p-0 font-jakarta-medium text-caption text-ink"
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
      </View>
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
    </Pressable>
  );
}
