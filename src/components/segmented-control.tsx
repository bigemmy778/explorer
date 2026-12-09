import { Pressable, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";
import { colors } from "@/theme/colors";

type Option<T extends string> = { value: T; label: string; icon?: LucideIcon };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Option<T>[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <View accessibilityRole="tablist" className="flex-row gap-1 self-start rounded-full bg-canvas p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            className={`h-11 flex-row items-center gap-2 rounded-full px-5 active:opacity-70 ${on ? "bg-ink" : ""}`}
          >
            {o.icon ? <Icon icon={o.icon} size={18} color={on ? colors.surface : colors.ink} /> : null}
            <Text
              className={`text-button ${on ? "font-jakarta-semibold text-surface" : "font-jakarta-medium text-ink"}`}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
