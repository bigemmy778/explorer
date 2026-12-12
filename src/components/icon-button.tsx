import { Pressable, type PressableProps } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Icon } from "./icon";
import { colors } from "@/theme/colors";

// Round icon-only button. The label is required because there is no text for screen readers.
// `active` is for toggles like favorites: the icon turns red and filled.
// A size-* or bg-* class passed in className replaces the default instead of fighting it.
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
  const custom = className ?? "";
  const size = /(^|\s)size-/.test(custom) ? "" : "size-14";
  const bg = /(^|\s)bg-/.test(custom) ? "" : "bg-canvas";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={active === undefined ? undefined : { selected: active }}
      className={`items-center justify-center rounded-full active:opacity-70 ${size} ${bg} ${custom}`}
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
