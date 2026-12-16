import { Pressable, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { Heart, MapPin, PawPrint, Star, type LucideIcon } from "lucide-react-native";
import type { Property } from "@/data/properties";
import { formatNaira } from "@/lib/format";
import { AMENITY_LABELS } from "@/lib/search/amenities";
import { EASE_OUT } from "../lib/motion";
import { colors } from "@/theme/colors";
import { AMENITY_ICONS } from "./amenity-icons";
import { Icon } from "./icon";
import { PressableScale } from "./pressable-scale";
import { StayImage } from "./stay-image";

function HeartButton({ saved, onToggle, title }: { saved: boolean; onToggle: () => void; title: string }) {
  const pop = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${title} from saved` : `Save ${title}`}
      accessibilityState={{ selected: saved }}
      hitSlop={10}
      onPress={() => {
        // a quick pop (90ms up, 110ms back), timing not spring because no finger momentum is involved
        pop.set(withSequence(withTiming(1.2, { duration: 90, easing: EASE_OUT }), withTiming(1, { duration: 110, easing: EASE_OUT })));
        onToggle();
      }}
      className="size-9 items-center justify-center rounded-full bg-canvas active:opacity-70"
    >
      <Animated.View style={style}>
        <Heart
          size={18}
          color={saved ? colors.danger : colors.ink}
          fill={saved ? colors.danger : "none"}
          strokeWidth={2}
          accessible={false}
        />
      </Animated.View>
    </Pressable>
  );
}

type Tag = { key: string; label: string; icon: LucideIcon };

function tagsFor(p: Property): Tag[] {
  const tags: Tag[] = p.amenities.slice(0, p.petsAllowed ? 1 : 2).map((a) => ({
    key: a,
    label: AMENITY_LABELS[a],
    icon: AMENITY_ICONS[a],
  }));
  if (p.petsAllowed) tags.push({ key: "pets", label: "Pet Friendly", icon: PawPrint });
  return tags;
}

// One result in the Search list.
export function StayRow({
  property,
  saved,
  onToggleSaved,
  onPress,
}: {
  property: Property;
  saved: boolean;
  onToggleSaved: () => void;
  onPress?: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      feedback="highlight"
      accessibilityRole="button"
      accessibilityLabel={`${property.title}, ${property.city}, ${formatNaira(property.pricePerNight)} per night`}
    >
      <View className="flex-row gap-4">
        <StayImage uri={property.image} alt={property.title} className="size-[120px] rounded-3xl" />

        <View className="flex-1 gap-1.5 py-0.5">
          <View className="flex-row items-start gap-2">
            <Text numberOfLines={2} className="flex-1 font-jakarta-bold text-body text-ink">
              {property.title}
            </Text>
            <HeartButton saved={saved} onToggle={onToggleSaved} title={property.title} />
          </View>

          <View className="flex-row items-center gap-1">
            <MapPin size={13} color={colors.muted} accessible={false} />
            <Text numberOfLines={1} className="flex-1 font-jakarta text-caption text-muted">
              {property.city}, {property.state}
            </Text>
          </View>

          <View className="flex-row items-center gap-1">
            <Star size={14} color={colors.primary} fill={colors.primary} accessible={false} />
            <Text className="font-jakarta-semibold text-caption text-ink">{property.rating.toFixed(1)}</Text>
            <Text className="font-jakarta text-caption text-muted">({property.reviewCount})</Text>
          </View>

          <View className="flex-row flex-wrap gap-1.5">
            {tagsFor(property).map((t) => (
              <View key={t.key} className="h-7 flex-row items-center gap-1 rounded-full bg-canvas px-2.5">
                <Icon icon={t.icon} size={12} />
                <Text className="font-jakarta-medium text-xs text-ink">{t.label}</Text>
              </View>
            ))}
          </View>

          <Text className="font-jakarta-extrabold text-body text-ink">
            {formatNaira(property.pricePerNight)} <Text className="font-jakarta text-caption text-muted">/ night</Text>
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}
