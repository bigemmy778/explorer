import { Text, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { Button } from "@/components/button";

// Placeholder for the real home screen. Reached after sign in / sign up.
export default function Home() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center gap-6 bg-canvas p-6">
      <Stack.Screen options={{ title: "Home", headerBackVisible: false, gestureEnabled: false }} />
      <Text className="font-jakarta-black text-heading text-ink">Welcome to Explorer</Text>
      <Button
        title="Design system"
        variant="secondary"
        trailingIcon={ArrowRight}
        onPress={() => router.push("/design-system")}
      />
      <Button title="Sign out" onPress={() => router.replace("/onboarding")} />
    </View>
  );
}
