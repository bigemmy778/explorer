import "./global.css";
import { Text, View } from "react-native";
import { ArrowRight } from "lucide-react-native";
import { useRouter } from "expo-router";
import { Button } from "@/components/button";



export default function App() {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center bg-white">
   <Text className="text-heading font-jakarta-bold text-ink bg-primary mb-10">Welcome Felz!</Text>
  <Button
        title="Design system"
        trailingIcon={ArrowRight}
        onPress={() => router.push("/design-system")}
      />
    </View>
  );
}