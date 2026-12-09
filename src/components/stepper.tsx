import { Pressable, Text, View } from "react-native";
import { Minus, Plus } from "lucide-react-native";
import { Icon } from "./icon";

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  label: string; // e.g. "guests"
}) {
  return (
    <View
      className="flex-row items-center gap-4"
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ now: value, min, max }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Fewer ${label}`}
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
        className={`size-11 items-center justify-center rounded-full border border-line bg-surface active:opacity-70 ${value <= min ? "opacity-40" : ""}`}
      >
        <Icon icon={Minus} size={18} />
      </Pressable>
      <Text className="min-w-6 text-center font-jakarta-bold text-body text-ink">{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`More ${label}`}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        className={`size-11 items-center justify-center rounded-full bg-primary active:opacity-70 ${value >= max ? "opacity-40" : ""}`}
      >
        <Icon icon={Plus} size={18} />
      </Pressable>
    </View>
  );
}
