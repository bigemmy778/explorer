import type { ReactNode } from "react";
import { Pressable, type PressableProps } from "react-native";
import Animated from "react-native-reanimated";
import { CSS_EASE_OUT } from "../lib/motion";

// Press feedback: shown on press-in, 120ms, strong ease-out. It is a Reanimated CSS transition, so it runs on
// the UI thread with no shared values. Reanimated skips it when the phone's "reduce motion" setting is on.
//  - "scale" (default): the card shrinks slightly. Right for cards and buttons.
//  - "highlight": the background tints instead. Right for full-width list rows, where a scaling row
//    reads as the whole screen squishing.
// The animated layer takes `style` only; `className` stays on the outer Pressable.
export function PressableScale({
  children,
  scaleTo = 0.97,
  feedback = "scale",
  className,
  ...props
}: Omit<PressableProps, "children"> & {
  children: ReactNode;
  scaleTo?: number;
  feedback?: "scale" | "highlight";
  className?: string;
}) {
  return (
    <Pressable className={className} pressRetentionOffset={20} {...props}>
      {({ pressed }) =>
        feedback === "scale" ? (
          <Animated.View
            style={{
              transform: [{ scale: pressed ? scaleTo : 1 }],
              transitionProperty: "transform",
              transitionDuration: 120,
              transitionTimingFunction: CSS_EASE_OUT,
            }}
          >
            {children}
          </Animated.View>
        ) : (
          <Animated.View
            style={{
              // bleeds 8px past the row so the tint has room around the content
              margin: -8,
              padding: 8,
              borderRadius: 28,
              backgroundColor: pressed ? "#F6F7FA" : "rgba(246,247,250,0)",
              transitionProperty: "backgroundColor",
              transitionDuration: 120,
              transitionTimingFunction: CSS_EASE_OUT,
            }}
          >
            {children}
          </Animated.View>
        )
      }
    </Pressable>
  );
}
