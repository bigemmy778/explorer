import { Text, type TextProps } from "react-native";

const variants = {
  display: "font-jakarta-extrabold text-display text-ink",
  heading: "font-jakarta-bold text-heading text-ink",
  body: "font-jakarta text-body text-ink",
  caption: "font-jakarta-medium text-caption text-muted",
  button: "font-jakarta-semibold text-button text-ink",
} as const;

export function ThemedText({
  variant = "body",
  className,
  ...props
}: TextProps & { variant?: keyof typeof variants; className?: string }) {
  return <Text className={`${variants[variant]} ${className ?? ""}`} {...props} />;
}