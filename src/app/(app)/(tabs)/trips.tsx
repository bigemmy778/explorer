import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";

// Placeholder until trips are built.
export default function Trips() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center gap-4 bg-surface p-6">
      <View className="size-20 items-center justify-center rounded-full bg-lavender-tint">
        <Icon icon={CalendarDays} size={32} />
      </View>
      <Text accessibilityRole="header" className="font-jakarta-extrabold text-heading text-ink">
        No trips yet
      </Text>
      <Text className="text-center font-jakarta text-caption text-muted">
        When you book a stay, it will show up here.
      </Text>
      <Button title="Find a stay" onPress={() => router.navigate("/search")} />
    </View>
  );
}
