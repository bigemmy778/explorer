import { useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useAuth } from "@/lib/auth/auth-provider";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/button";

export default function Profile() {
  const router = useRouter();
  const { session, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const onSignOut = async () => {
    setSigningOut(true);
    await signOut(); // the route guard then returns the user to onboarding
  };

  return (
    <View className="flex-1 items-center justify-center gap-6 bg-surface p-6">
      <Avatar name={session?.name ?? ""} size={88} />
      <View className="items-center gap-1">
        <Text className="font-jakarta text-caption text-muted">Signed in as</Text>
        <Text className="font-jakarta-extrabold text-heading text-ink">{session?.name}</Text>
        <Text className="font-jakarta text-caption text-muted">{session?.email}</Text>
      </View>
      <View className="w-full gap-3">
        <Button
          title="Design system"
          variant="secondary"
          trailingIcon={ArrowRight}
          onPress={() => router.push("/design-system")}
        />
        <Button title="Sign out" loading={signingOut} onPress={onSignOut} />
      </View>
    </View>
  );
}
