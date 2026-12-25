import { Stack } from "expo-router";

// Signed-in area. The four tabs live in (tabs); other screens (like the design system) stack on top.
export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="stay/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="ask/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="design-system" options={{ title: "Design system" }} />
    </Stack>
  );
}
