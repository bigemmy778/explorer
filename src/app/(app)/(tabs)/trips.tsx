import { Alert, FlatList, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CalendarDays } from "lucide-react-native";
import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { PressableScale } from "@/components/pressable-scale";
import { StayImage } from "@/components/stay-image";
import { formatNaira } from "@/lib/format";
import { posthog } from "@/lib/posthog";
import { formatRange, todayKey } from "@/lib/trips/dates";
import { useTrips, type Trip } from "@/lib/trips/store";

// Trips: the booking requests saved from Stay Details. They live on this phone only until booking is built.

function TripCard({ trip, past, onOpen, onRemove }: { trip: Trip; past: boolean; onOpen: () => void; onRemove: () => void }) {
  const place = `${trip.city}, ${trip.state}`;
  const summary = `${formatRange(trip.checkIn, trip.checkOut)} · ${trip.nights} ${trip.nights === 1 ? "night" : "nights"} · ${trip.guests} ${
    trip.guests === 1 ? "guest" : "guests"
  }`;

  return (
    <View className="rounded-3xl bg-lavender-tint p-3">
      <PressableScale
        feedback="highlight"
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${trip.title}, ${place}. ${summary}. Total ${formatNaira(trip.total)}. Open stay`}
        className="rounded-2xl"
      >
        <View className="flex-row gap-3">
          <StayImage uri={trip.image} alt={trip.title} className="size-24 rounded-2xl" />
          <View className="flex-1 gap-1">
            <View className="self-start rounded-full bg-surface px-3 py-1">
              <Text className="font-jakarta-semibold text-caption text-ink">{past ? "Past" : "Request saved"}</Text>
            </View>
            <Text numberOfLines={2} className="font-jakarta-bold text-body text-ink">
              {trip.title}
            </Text>
            <Text numberOfLines={1} className="font-jakarta text-caption text-muted">
              {place}
            </Text>
          </View>
        </View>
      </PressableScale>

      <View className="mt-3 gap-1 px-1">
        <Text className="font-jakarta-semibold text-caption text-ink">{summary}</Text>
        <View className="flex-row items-center justify-between">
          <Text className="font-jakarta-extrabold text-body text-ink">{formatNaira(trip.total)} total</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${trip.title} from Trips`}
            onPress={onRemove}
            hitSlop={8}
            className="h-10 justify-center active:opacity-70"
          >
            <Text className="font-jakarta-bold text-caption text-ink underline">Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function Trips() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { trips, ready, remove } = useTrips();
  const today = todayKey();

  // Upcoming first (soonest check-in), past trips after, newest first.
  const upcoming = trips.filter((t) => t.checkOut >= today).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
  const past = trips.filter((t) => t.checkOut < today).sort((a, b) => b.checkIn.localeCompare(a.checkIn));
  const data = [...upcoming, ...past];

  const confirmRemove = (trip: Trip) =>
    Alert.alert("Remove this trip?", `${trip.title} will be removed from Trips on this phone.`, [
      { text: "Keep it", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          posthog?.capture("trip_removed", { stay_id: trip.stayId });
          remove(trip.id);
        },
      },
    ]);

  return (
    <View className="flex-1 bg-surface">
      <View className="px-6 pb-3" style={{ paddingTop: insets.top + 12 }}>
        <Text accessibilityRole="header" className="font-jakarta-extrabold text-heading text-ink">
          Trips
        </Text>
        {data.length > 0 ? (
          <Text className="font-jakarta text-caption text-muted">
            Saved on this phone. Booking isn't live yet, so hosts aren't contacted.
          </Text>
        ) : null}
      </View>

      <FlatList
        data={data}
        keyExtractor={(t) => t.id}
        contentContainerClassName="gap-4 px-6 pb-8"
        contentContainerStyle={data.length === 0 ? { flexGrow: 1 } : undefined}
        renderItem={({ item }) => (
          <TripCard
            trip={item}
            past={item.checkOut < today}
            onOpen={() => router.push({ pathname: "/stay/[id]", params: { id: item.stayId, source: "trips" } })}
            onRemove={() => confirmRemove(item)}
          />
        )}
        ListEmptyComponent={
          ready ? (
            <View className="flex-1 items-center justify-center gap-4 p-6">
              <View className="size-20 items-center justify-center rounded-full bg-lavender-tint">
                <Icon icon={CalendarDays} size={32} />
              </View>
              <Text className="font-jakarta-extrabold text-heading text-ink">No trips yet</Text>
              <Text className="text-center font-jakarta text-caption text-muted">
                Pick dates on a stay and tap Request to book. It will show up here.
              </Text>
              <Button title="Find a stay" onPress={() => router.navigate("/search")} />
            </View>
          ) : (
            <View />
          )
        }
      />
    </View>
  );
}
