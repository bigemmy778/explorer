import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";

// Real Liquid Glass only exists on iOS 26+. Everywhere else (older iOS, Android, web)
// we draw a dark translucent pill instead, so white text on top stays readable.
function glassSupported() {
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
}

const supported = glassSupported();

export function GlassPill({ children }: { children: ReactNode }) {
  if (supported) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme="dark"
        tintColor="rgba(11, 11, 26, 0.35)"
        style={styles.pill}
      >
        {children}
      </GlassView>
    );
  }
  return (
    <View className="bg-scrim" style={styles.pill}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 9999,
    justifyContent: "center",
    alignSelf: "flex-start",
    overflow: "hidden",
  },
});