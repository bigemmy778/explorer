import React, { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

const LENGTH = 6;

// Six boxes that show the digits, driven by ONE invisible TextInput on top.
// That keeps paste, the number pad and iOS/Android one-time-code autofill working normally.
export function CodeInput({
  value,
  onChange,
  onComplete,
  editable = true,
}: {
  value: string;
  onChange: (code: string) => void;
  onComplete?: (code: string) => void;
  editable?: boolean;
}) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, LENGTH);
    onChange(digits);
    if (digits.length === LENGTH) onComplete?.(digits);
  };

  return (
    <Pressable accessible={false} onPress={() => inputRef.current?.focus()}>
      <View className="flex-row gap-2" pointerEvents="none">
        {Array.from({ length: LENGTH }, (_, i) => {
          const active = focused && i === Math.min(value.length, LENGTH - 1);
          return (
            <View
              key={i}
              className={`h-16 flex-1 items-center justify-center rounded-input border-2 ${
                active ? "border-lavender bg-lavender-tint" : "border-transparent bg-canvas"
              }`}
            >
              <Text className="font-jakarta-bold text-heading text-ink">{value[i] ?? ""}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        accessibilityLabel="6-digit verification code"
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={editable}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={LENGTH}
        caretHidden
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0.02 }}
      />
    </Pressable>
  );
}
