import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { ChevronDown, ChevronLeft, RotateCw, Search as SearchIcon, SlidersHorizontal, WifiOff, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Property } from "@/data/properties";
import { posthog } from "@/lib/posthog";
import { useStays } from "@/lib/sanity/use-stays";
import { parseQuery } from "@/lib/search/parse";
import { placesOf, sortStays, SORT_LABELS, type SortKey } from "@/lib/search/search";
import { useSearch } from "@/lib/search/use-search";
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

// Searches that find nothing are how we learn what to add to Sanity, so the words go with that one event
// (lowercased, trimmed, capped). Set to false to send only lengths and flags.
const TRACK_QUERY_TEXT_WHEN_EMPTY = true;
const TRACK_DEBOUNCE_MS = 700;

const Separator = () => <View style={{ height: 20 }} />;

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { q, t } = useLocalSearchParams<{ q?: string; t?: string }>();

  const [query, setQuery] = useState(q ?? "");
  const [cabins, setCabins] = useState(false);
  const [under, setUnder] = useState(false);
  const [pets, setPets] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [sort, setSort] = useState<SortKey>("best");
  const [sortOpen, setSortOpen] = useState(false);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const { stays, status: staysStatus, refreshing, refresh, retry: retryStays } = useStays();

  // The Home search bar sends its sentence here. `t` changes on every send, so the same words twice still apply.
  useEffect(() => {
    setQuery(q ?? "");
  }, [q, t]);

  // Steps 2-5 of the search plan live in useSearch: parse, build the GROQ query, ask Sanity, rank.
  const chips = useMemo(
    () => ({ type: cabins ? ("cabin" as const) : undefined, maxPrice: under ? UNDER_PRICE : undefined, pets, quiet }),
    [cabins, under, pets, quiet],
  );
  const search = useSearch(stays, query, chips);
  // Sorting is local: it reorders what Sanity already returned and never asks again.
  const results = useMemo(() => sortStays(search.results, sort), [search.results, sort]);

  const failed = staysStatus === "error" || search.status === "error";
  const loadingFirst = staysStatus === "loading" || (search.status === "searching" && search.settled === null);
  const retry = () => {
    if (staysStatus === "error") retryStays();
    search.retry();
  };

  // Track every completed search, whether or not it found anything. Fires once the results for the current words and
  // chips are in and the guest has paused; never per keystroke, never on an error, never twice for the same search.
  const lastTracked = useRef("");
  useEffect(() => {
    const done = search.settled;
    if (search.status !== "ready" || !done) return;
    const text = done.text.toLowerCase();
    const filtersOn = Boolean(done.chips.type || done.chips.maxPrice || done.chips.pets || done.chips.quiet);
    if (!text && !filtersOn) return;

    const timer = setTimeout(() => {
      const count = search.results.length;
      const signature = JSON.stringify([text, done.chips, count]);
      if (signature === lastTracked.current) return;
      lastTracked.current = signature;

      const parsed = parseQuery(text, placesOf(stays));
      posthog?.capture("stay_search_completed", {
        query_length: text.length,
        word_count: text ? text.split(/\s+/).length : 0,
        result_count: count,
        has_results: count > 0,
        chip_cabins: Boolean(done.chips.type),
        chip_under_price: Boolean(done.chips.maxPrice),
        chip_pet_friendly: Boolean(done.chips.pets),
        chip_quiet: Boolean(done.chips.quiet),
        parsed_type: parsed.type ?? null,
        parsed_max_price: parsed.maxPrice ?? null,
        parsed_guests: parsed.guests ?? null,
        parsed_pets: parsed.pets,
        parsed_place: parsed.place ?? null,
        parsed_amenities: parsed.amenities,
        parsed_soft_term_count: parsed.softTerms.length,
        ranking: parsed.softTerms.length > 0 ? "semantic" : "rating",
        source: "search",
        // Only on searches that found nothing: these words are the list of stays to add next.
        ...(count === 0 && TRACK_QUERY_TEXT_WHEN_EMPTY ? { query_text: text.slice(0, 100) } : {}),
      });
    }, TRACK_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [search.status, search.settled, search.results.length, stays]);

  const toggleSaved = (id: string) =>
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        posthog?.capture("stay_unsaved", { stay_id: id });
      } else {
        next.add(id);
        posthog?.capture("stay_saved", { stay_id: id });
      }
      return next;
    });

  // No `entering` on rows: list rows get recycled while scrolling, so per-row entrances replay at random.
  // Filter and sort changes animate through itemLayoutAnimation below instead.
  const renderItem = ({ item }: { item: Property }) => (
    <View style={{ paddingHorizontal: 24 }}>
      <StayRow
        property={item}
        saved={saved.has(item.id)}
        onToggleSaved={() => toggleSaved(item.id)}
        onPress={() => router.push({ pathname: "/stay/[id]", params: { id: item.id, source: "search" } })}
      />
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
          <FilterChip label="Quiet" selected={quiet} onPress={() => setQuiet((v) => !v)} />
        </ScrollView>

        <View className="flex-row items-center justify-between">
          <Text accessibilityLiveRegion="polite" className="font-jakarta-semibold text-caption text-ink">
            {loadingFirst ? "Loading stays…" : failed ? "Couldn't load stays" : `${results.length} ${results.length === 1 ? "stay" : "stays"}`}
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
                    posthog?.capture("search_sort_changed", { sort: key });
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
      data={failed ? [] : results}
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
        loadingFirst ? (
          <View style={{ alignItems: "center", paddingTop: 48 }}>
            <ActivityIndicator color={colors.ink} />
          </View>
        ) : failed ? (
          <Animated.View
            entering={FadeIn.duration(250).easing(EASE_OUT)}
            style={{ alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 64 }}
          >
            <View className="size-16 items-center justify-center rounded-full bg-lavender-tint">
              <Icon icon={WifiOff} size={26} />
            </View>
            <Text className="font-jakarta-extrabold text-heading text-ink">Couldn't load stays</Text>
            <Text className="text-center font-jakarta text-caption text-muted">
              Check your connection and try again.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Try again"
              onPress={retry}
              className="mt-2 h-12 flex-row items-center gap-2 rounded-full bg-primary px-6 active:opacity-80"
            >
              <Icon icon={RotateCw} size={18} />
              <Text className="font-jakarta-semibold text-caption text-ink">Try again</Text>
            </Pressable>
          </Animated.View>
        ) : search.status === "searching" ? (
          <View />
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
                    setQuiet(false);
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
