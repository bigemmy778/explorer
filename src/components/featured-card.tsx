import { Text, View } from "react-native";
import { ArrowRight, MapPin, Star } from "lucide-react-native";
import type { Property } from "../data/properties";
import { colors } from "@/theme/colors";
import { PressableScale } from "./pressable-scale";
import { StayImage } from "./stay-image";

// The big photo card in the Home feed.
export function FeaturedCard({ property, onPress }: { property: Property; onPress?: () => void }) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${property.title}, ${property.city}, rated ${property.rating}`}
      className="overflow-hidden rounded-[28px]"
    >
      <View className="h-[300px] justify-end">
        <StayImage uri={property.image} alt={property.title} className="absolute inset-0" />

        {/* darkens the lower half so the white text stays readable */}
        <View pointerEvents="none" className="absolute bottom-0 left-0 right-0 h-3/5 bg-scrim" />

        <View className="absolute right-4 top-4 h-9 flex-row items-center gap-1 rounded-full bg-surface px-3">
          <Star size={15} color={colors.primary} fill={colors.primary} accessible={false} />
          <Text className="font-jakarta-bold text-caption text-ink">{property.rating.toFixed(1)}</Text>
        </View>

        <View className="flex-row items-end justify-between gap-4 px-5 pb-5">
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-1">
              <MapPin size={14} color={colors.surface} accessible={false} />
              <Text numberOfLines={1} className="flex-1 font-jakarta-medium text-caption text-surface">
                {property.city}, {property.state}
              </Text>
            </View>
            <Text numberOfLines={2} className="font-jakarta-extrabold text-[26px] leading-[30px] text-surface">
              {property.title}
            </Text>
          </View>
          <View className="size-14 items-center justify-center rounded-full bg-surface">
            <ArrowRight size={22} color={colors.ink} strokeWidth={2} accessible={false} />
          </View>
        </View>
      </View>
    </PressableScale>
  );
}
