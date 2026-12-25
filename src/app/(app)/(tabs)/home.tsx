import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown, LinearTransition } from "react-native-reanimated";
import {
  ArrowUpRight,
  Building2,
  Home as HomeIcon,
  Mountain,
  Palmtree,
  RotateCw,
  Search,
  Sparkles,
  Waves,
  WifiOff,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "@/lib/auth/auth-provider";
import type { Property, StayType } from "@/data/properties";
import { posthog } from "@/lib/posthog";
import { useStays } from "@/lib/sanity/use-stays";
import { Avatar } from "@/components/avatar";
import { FeaturedCard } from "@/components/featured-card";
import { FilterChip } from "@/components/filter-chip";
import { Icon } from "@/components/icon";
import { EASE_OUT } from "@/lib/motion";
import { colors } from "@/theme/colors";

type Category = "all" | StayType;

const CATEGORIES = [
  { key: "all", label: "All Stays", icon: HomeIcon },
  { key: "cabin", label: "Cabins", icon: Mountain },
  { key: "beach", label: "Beach", icon: Waves },
  { key: "city", label: "City", icon: Building2 },
  { key: "villa", label: "Villas", icon: Palmtree },
] as const;

// Entrance for the header blocks, played once when the screen first mounts (it is not replayed on tab switches).
// 250ms strong ease-out, a short stagger. Reanimated skips it when "reduce motion" is on.
const enter = (delay: number) => FadeInDown.delay(delay).duration(250).easing(EASE_OUT);

const Separator = () => <View style={{ height: 16 }} />;

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const { stays, status, refreshing, refresh, retry } = useStays();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");

  const firstName = session?.name.split(" ")[0] ?? "there";
  // Every stay in the chosen category: featured ones first, then the best rated.
  const feed = useMemo(
    () =>
      stays
        .filter((p) => category === "all" || p.type === category)
        .sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating),
    [stays, category],
  );

  // Hands the sentence to the Search tab. `t` changes every time so searching the same words twice still updates it.
  const openSearch = () => {
    posthog?.capture("stay_search_submitted", { query_length: query.trim().length, source: "home" });
    router.navigate({ pathname: "/search", params: { q: query.trim(), t: String(Date.now()) } });
    setQuery("");
  };

  // Kept as an element (not a component) so the search box keeps focus while you type.
  const header = (
    <View style={{ gap: 20, paddingBottom: 20 }}>
      <Animated.View entering={enter(0)} style={{ gap: 4, paddingHorizontal: 24 }}>
        <View className="flex-row items-center justify-between">
          <Text className="font-jakarta-black text-[36px] text-ink">explorer</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open your profile"
            onPress={() => router.navigate("/profile")}
            className="active:opacity-70"
          >
            <Avatar name={session?.name ?? ""} size={56} />
          </Pressable>
        </View>

        <Text className="mt-2 font-jakarta-medium text-caption text-muted">Hey, {firstName} 👋</Text>
        <View className="flex-row items-end justify-between">
          <Text accessibilityRole="header" className="font-jakarta-extrabold text-[40px] leading-[44px] text-ink">
            {"Find your\nnext stay"}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search all stays"
            onPress={() => router.navigate("/search")}
            className="size-14 items-center justify-center rounded-full bg-canvas active:opacity-70"
          >
            <Icon icon={Search} size={22} />
          </Pressable>
        </View>
      </Animated.View>

      {/* Describe the stay in one sentence; return or the arrow opens the Search tab */}
      <Animated.View entering={enter(90)} style={{ paddingHorizontal: 24 }}>
        <View className="h-14 flex-row items-center gap-3 rounded-full bg-lavender pl-5 pr-2">
          <Icon icon={Sparkles} size={18} />
          <TextInput
            accessibilityLabel="Describe your stay"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={openSearch}
            returnKeyType="search"
            placeholder="quiet pet friendly cabin with generator"
            placeholderTextColor={colors.muted}
            className="flex-1 p-0 font-jakarta-medium text-caption text-ink"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search"
            onPress={openSearch}
            className="size-10 items-center justify-center rounded-full bg-surface active:opacity-70"
          >
            <Icon icon={ArrowUpRight} size={20} />
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View
        entering={enter(160)}
        style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, paddingHorizontal: 24 }}
      >
        {CATEGORIES.map((c) => (
          <FilterChip
            key={c.key}
            label={c.label}
            icon={c.icon}
            tone="yellow"
            selected={category === c.key}
            onPress={() => {
              setCategory(c.key);
              posthog?.capture("stay_category_selected", { category: c.key });
            }}
          />
        ))}
      </Animated.View>

      <Text accessibilityLiveRegion="polite" className="px-6 font-jakarta-semibold text-caption text-muted">
        {status === "loading"
          ? "Loading stays…"
          : status === "error"
            ? "Couldn't load stays"
            : `${feed.length} ${feed.length === 1 ? "stay" : "stays"}`}
      </Text>
    </View>
  );

  // No `entering` on rows: list rows get recycled while scrolling, so per-row entrances replay at random.
  // Category changes animate through itemLayoutAnimation below instead.
  const renderItem = ({ item }: { item: Property }) => (
    <View style={{ paddingHorizontal: 24 }}>
      <FeaturedCard
        property={item}
        onPress={() => router.push({ pathname: "/stay/[id]", params: { id: item.id, source: "home" } })}
      />
    </View>
  );

  // A list (not a ScrollView) so 50 photo cards are only drawn as you scroll to them.
  return (
    <Animated.FlatList
      style={{ flex: 1, backgroundColor: colors.surface }}
      data={feed}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={header}
      itemLayoutAnimation={LinearTransition.duration(250).easing(EASE_OUT)}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      refreshing={refreshing}
      onRefresh={refresh}
      ListEmptyComponent={
        status === "loading" ? (
          <View style={{ alignItems: "center", paddingTop: 48 }}>
            <ActivityIndicator color={colors.ink} />
          </View>
        ) : status === "error" ? (
          <View style={{ alignItems: "center", gap: 12, paddingHorizontal: 24, paddingTop: 48 }}>
            <View className="size-16 items-center justify-center rounded-full bg-lavender-tint">
              <Icon icon={WifiOff} size={26} />
            </View>
            <Text className="font-jakarta-extrabold text-heading text-ink">Couldn't load stays</Text>
            <Text className="text-center font-jakarta text-caption text-muted">Check your connection and try again.</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Try again"
              onPress={retry}
              className="mt-2 h-12 flex-row items-center gap-2 rounded-full bg-primary px-6 active:opacity-80"
            >
              <Icon icon={RotateCw} size={18} />
              <Text className="font-jakarta-semibold text-caption text-ink">Try again</Text>
            </Pressable>
          </View>
        ) : (
          <View />
        )
      }
      initialNumToRender={4}
      windowSize={7}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 32 }}
    />
  );
}
