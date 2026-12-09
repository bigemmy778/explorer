import type { LucideIcon } from "lucide-react-native";
import { colors } from "@/theme/colors";

export function Icon({
  icon: Glyph,
  size = 20,
  color = colors.ink,
  strokeWidth = 2,
  fill = "none",
}: {
  icon: LucideIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
  fill?: string;
}) {
  // Decorative: the control that holds the icon supplies the accessibility label.
  return <Glyph size={size} color={color} strokeWidth={strokeWidth} fill={fill} accessible={false} />;
}