import { useState } from "react";
import { Text, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useAuth } from "@/lib/auth/auth-provider";
import { Button } from "@/components/button";

// Placeholder for the real home screen. Only signed-in users can reach it.
export default function Home() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const onSignOut = async () => {
    setSigningOut(true);
    await signOut(); // the route guard then returns the user to onboarding
  };

  return (
    <View className="flex-1 items-center justify-center gap-6 bg-canvas p-6">
      <Stack.Screen options={{ title: "Home", headerBackVisible: false, gestureEnabled: false }} />
      <View className="items-center gap-1">
        <Text className="font-jakarta text-caption text-muted">Signed in as</Text>
        <Text className="font-jakarta-extrabold text-heading text-ink">{session?.name}</Text>
        <Text className="font-jakarta text-caption text-muted">{session?.email}</Text>
      </View>
      <Button
        title="Design system"
        variant="secondary"
        trailingIcon={ArrowRight}
        onPress={() => router.push("/design-system")}
      />
      <Button title="Sign out" loading={signingOut} onPress={onSignOut} />
    </View>
  );
}
