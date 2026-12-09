import { Pressable, type PressableProps } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";
import { colors } from "@/theme/colors";

// Round icon-only button. The label is required because there is no text for screen readers.
// `active` is for toggles like favorites: the icon turns red and filled.
export function IconButton({
  icon,
  label,
  active,
  className,
  ...props
}: Omit<PressableProps, "children"> & {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  className?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={active === undefined ? undefined : { selected: active }}
      className={`size-14 items-center justify-center rounded-full bg-canvas active:opacity-70 ${className ?? ""}`}
      {...props}
    >
      <Icon
        icon={icon}
        size={22}
        color={active ? colors.danger : colors.ink}
        fill={active ? colors.danger : "none"}
      />
    </Pressable>
  );
}