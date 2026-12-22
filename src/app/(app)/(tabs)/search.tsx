import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { ChevronDown, ChevronLeft, Search as SearchIcon, SlidersHorizontal, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Property } from "@/data/properties";
import { useStays } from "@/lib/sanity/use-stays";
import { searchStays, SORT_LABELS, type SortKey } from "@/lib/search/search";
import { FilterChip } from "@/components/filter-chip";
import { Icon } from "@/components/icon";
import { StayRow } from "@/components/stay-row";
import { EASE_OUT } from "@/lib/motion";
import { colors } from "@/theme/colors";

const SUGGESTIONS = [
  "quiet cabin with a fire pit",
  "beach house in Lagos",
  "villa with pool under 500k",
  "apartment in Abuja with generator",
];

const UNDER_PRICE = 100_000;

const Separator = () => <View style={{ height: 20 }} />;

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { q, t } = useLocalSearchParams<{ q?: string; t?: string }>();

  const [query, setQuery] = useState(q ?? "");
  const [cabins, setCabins] = useState(false);
  const [under, setUnder] = useState(false);
  const [pets, setPets] = useState(false);
  const [sort, setSort] = useState<SortKey>("best");
  const [sortOpen, setSortOpen] = useState(false);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const { stays, status, refreshing, refresh } = useStays();

  // The Home search bar sends its sentence here. `t` changes on every send, so the same words twice still apply.
  useEffect(() => {
    setQuery(q ?? "");
  }, [q, t]);

  // Typing stays instant; the list catches up a moment later.
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(
    () =>
      searchStays(
        stays,
        deferredQuery,
        { type: cabins ? "cabin" : undefined, maxPrice: under ? UNDER_PRICE : undefined, pets },
        sort,
      ),
    [stays, deferredQuery, cabins, under, pets, sort],
  );

  const toggleSaved = (id: string) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // No `entering` on rows: list rows get recycled while scrolling, so per-row entrances replay at random.
  // Filter and sort changes animate through itemLayoutAnimation below instead.
  const renderItem = ({ item }: { item: Property }) => (
    <View style={{ paddingHorizontal: 24 }}>
      {/* Property details aren't built yet, so tapping a result only gives press feedback. */}
      <StayRow property={item} saved={saved.has(item.id)} onToggleSaved={() => toggleSaved(item.id)} />
    </View>
  );

  // Kept as an element (not a component) so the search box keeps focus while you type.
  const header = (
    <View className="gap-3 px-6 pb-2">
        <View className="flex-row items-center gap-3">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to home"
            onPress={() => router.navigate("/home")}
            className="size-12 items-center justify-center rounded-full bg-canvas active:opacity-70"
          >
            <Icon icon={ChevronLeft} size={22} />
          </Pressable>

          <View className="h-12 flex-1 flex-row items-center gap-2 rounded-full bg-lavender-tint pl-4 pr-2">
            <Icon icon={SearchIcon} size={18} />
            <TextInput
              accessibilityLabel="Describe your stay"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
              placeholder="Describe your stay"
              placeholderTextColor={colors.muted}
              className="flex-1 p-0 font-jakarta-medium text-caption text-ink"
            />
            {query.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={8}
                onPress={() => setQuery("")}
                className="size-8 items-center justify-center rounded-full active:opacity-70"
              >
                <Icon icon={X} size={16} />
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sort options"
              accessibilityState={{ expanded: sortOpen }}
              hitSlop={8}
              onPress={() => setSortOpen((o) => !o)}
              className="size-8 items-center justify-center rounded-full active:opacity-70"
            >
              <Icon icon={SlidersHorizontal} size={18} />
            </Pressable>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <FilterChip label="Cabins" selected={cabins} onPress={() => setCabins((v) => !v)} />
          <FilterChip label="Under ₦100k" selected={under} onPress={() => setUnder((v) => !v)} />
          <FilterChip label="Pet Friendly" selected={pets} onPress={() => setPets((v) => !v)} />
        </ScrollView>

        <View className="flex-row items-center justify-between">
          <Text accessibilityLiveRegion="polite" className="font-jakarta-semibold text-caption text-ink">
            {status === "loading" ? "Loading stays…" : `${results.length} ${results.length === 1 ? "stay" : "stays"}`}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Sort by ${SORT_LABELS[sort]}`}
            onPress={() => setSortOpen((o) => !o)}
            className="min-h-9 flex-row items-center gap-1 active:opacity-70"
          >
            <Text className="font-jakarta text-caption text-muted">
              Sort by <Text className="font-jakarta-semibold text-ink">{SORT_LABELS[sort]}</Text>
            </Text>
            <Icon icon={ChevronDown} size={16} />
          </Pressable>
        </View>

        {sortOpen ? (
          <Animated.View entering={FadeInDown.duration(200).easing(EASE_OUT)} exiting={FadeOut.duration(120)}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <FilterChip
                  key={key}
                  label={SORT_LABELS[key]}
                  selected={sort === key}
                  onPress={() => {
                    setSort(key);
                    setSortOpen(false);
                  }}
                />
              ))}
            </ScrollView>
          </Animated.View>
        ) : null}
      </View>
  );

  // The list itself is the screen. iOS only gives the native tab bar its blur and bottom spacing
  // when a scroll view is the screen's root, so the search box lives in the list header.
  return (
    <Animated.FlatList
      style={{ flex: 1, backgroundColor: colors.surface }}
      data={results}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ItemSeparatorComponent={Separator}
      ListHeaderComponent={header}
      itemLayoutAnimation={LinearTransition.duration(250).easing(EASE_OUT)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 32 }}
      refreshing={refreshing}
      onRefresh={refresh}
      ListEmptyComponent={
        status === "loading" ? (
          <View style={{ alignItems: "center", paddingTop: 48 }}>
            <ActivityIndicator color={colors.ink} />
          </View>
        ) : (
        <Animated.View
          entering={FadeIn.duration(250).easing(EASE_OUT)}
          style={{ alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 64 }}
        >
          <View className="size-16 items-center justify-center rounded-full bg-lavender-tint">
            <Icon icon={SearchIcon} size={26} />
          </View>
          <Text className="font-jakarta-extrabold text-heading text-ink">No stays match that</Text>
          <Text className="text-center font-jakarta text-caption text-muted">
            Try fewer words, or one of these:
          </Text>
          <View className="mt-2 flex-row flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <FilterChip
                key={s}
                label={s}
                onPress={() => {
                  setCabins(false);
                  setUnder(false);
                  setPets(false);
                  setQuery(s);
                }}
              />
            ))}
          </View>
        </Animated.View>
        )
      }
    />
  );
}
