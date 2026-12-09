import { Pressable, Text, View } from "react-native";
import { CircleAlert, CircleCheck, X } from "lucide-react-native";
import { Icon } from "./icon";
import { colors } from "@/theme/colors";

const kinds = {
  success: { box: "bg-success-tint", glyph: CircleCheck, color: colors.success, role: "none" as const },
  error: { box: "bg-danger-tint", glyph: CircleAlert, color: colors.danger, role: "alert" as const },
};

export function Alert({
  kind,
  message,
  onDismiss,
}: {
  kind: keyof typeof kinds;
  message: string;
  onDismiss?: () => void;
}) {
  const k = kinds[kind];
  return (
    <View
      accessibilityRole={k.role}
      className={`min-h-16 flex-row items-center gap-3.5 rounded-input px-4 py-3 ${k.box}`}
    >
      <Icon icon={k.glyph} size={28} color={k.color} />
      <Text className="flex-1 font-jakarta-medium text-body text-ink">{message}</Text>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          hitSlop={12}
          onPress={onDismiss}
          className="size-11 items-center justify-center active:opacity-70"
        >
          <Icon icon={X} size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}
