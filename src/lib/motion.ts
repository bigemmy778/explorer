import { cubicBezier, Easing } from "react-native-reanimated";

// Shared motion values (from the expo-animation skill). Strong ease-out for anything entering,
// leaving or giving press feedback. Never ease-in on UI: it starts slow right when the user is watching.
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1); // withTiming / .easing(...)
export const CSS_EASE_OUT = cubicBezier(0.23, 1, 0.32, 1); // transitionTimingFunction
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1); // things moving on screen
