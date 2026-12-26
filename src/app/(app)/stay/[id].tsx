import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Share,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  FileText,
  Heart,
  MapPin,
  MessageSquareText,
  PawPrint,
  RotateCw,
  Share2,
  Star,
  WifiOff,
  type LucideIcon,
} from "lucide-react-native";
import { Avatar } from "@/components/avatar";
import { AMENITY_ICONS } from "@/components/amenity-icons";
import { BookingSheet } from "@/components/booking-sheet";
import { PolicySheet, type SheetKind } from "@/components/policy-sheet";
import { PressableScale } from "@/components/pressable-scale";
import { StayImage } from "@/components/stay-image";
import { formatNaira } from "@/lib/format";
import { EASE_OUT } from "@/lib/motion";
import { posthog } from "@/lib/posthog";
import { useStay } from "@/lib/sanity/use-stay";
import { useStays } from "@/lib/sanity/use-stays";
import { AMENITY_LABELS } from "@/lib/search/amenities";
import { cancellationHeadline, hostSubtitle, sampleTotal } from "@/lib/stay-text";
import { priceBreakdown, emptySelection, type Selection } from "@/lib/trips/booking";
import { nightsBetween } from "@/lib/trips/dates";
import { colors } from "@/theme/colors";

const HERO_HEIGHT = 360;

// A round white button that sits on the photo.
function RoundButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      className="size-11 items-center justify-center rounded-full bg-surface active:opacity-70"
    >
      {children}
    </Pressable>
  );
}

function SaveButton({ saved, onToggle, title }: { saved: boolean; onToggle: () => void; title: string }) {
  const pop = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${title} from saved` : `Save ${title}`}
      accessibilityState={{ selected: saved }}
      hitSlop={6}
      onPress={() => {
        // a quick pop (90ms up, 110ms back), timing not spring because no finger momentum is involved
        pop.set(withSequence(withTiming(1.2, { duration: 90, easing: EASE_OUT }), withTiming(1, { duration: 110, easing: EASE_OUT })));
        onToggle();
      }}
      className="size-11 items-center justify-center rounded-full bg-surface active:opacity-70"
    >
      <Animated.View style={style}>
        <Heart
          size={20}
          color={saved ? colors.danger : colors.ink}
          fill={saved ? colors.danger : "none"}
          strokeWidth={2}
          accessible={false}
        />
      </Animated.View>
    </Pressable>
  );
}

function InfoCard({
  icon: IconComponent,
  title,
  subtitle,
  onPress,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      className="overflow-hidden rounded-3xl"
    >
      <View className="flex-row items-center gap-3 rounded-3xl bg-lavender-tint p-4">
        <View className="size-12 items-center justify-center rounded-2xl bg-surface">
          <IconComponent size={22} color={colors.ink} accessible={false} />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-jakarta-bold text-body text-ink">{title}</Text>
          <Text numberOfLines={2} className="font-jakarta text-caption text-muted">
            {subtitle}
          </Text>
        </View>
        <ChevronRight size={20} color={colors.ink} accessible={false} />
      </View>
    </PressableScale>
  );
}

// Greyed-out blocks shown where the host and policy cards go while they load.
function CardPlaceholder() {
  return <View className="h-[80px] rounded-3xl bg-canvas" />;
}

export default function StayDetails() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id, source } = useLocalSearchParams<{ id: string; source?: string }>();

  const { stays } = useStays();
  const { detail, status, retry } = useStay(id);
  // The list already has the basics, so the top of the screen can show at once while host and policies load.
  const base = stays.find((s) => s.id === id);
  const property = detail?.property ?? base;

  const [photoIndex, setPhotoIndex] = useState(0);
  const [saved, setSaved] = useState(false);
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selection, setSelection] = useState<Selection>(emptySelection);

  // One event per time a stay is opened, with the facts we already know about it.
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current || !id) return;
    tracked.current = true;
    posthog?.capture("stay_opened", {
      stay_id: id,
      source: source ?? "unknown",
      ...(base
        ? {
            stay_type: base.type,
            city: base.city,
            state: base.state,
            price_per_night: base.pricePerNight,
            rating: base.rating,
            review_count: base.reviewCount,
            is_featured: base.featured,
          }
        : {}),
    });
  }, [id, source, base]);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/home"));

  // Booking is not live yet. The button opens the dates sheet, and a request is saved to Trips on this phone.
  const openBooking = () => {
    posthog?.capture("stay_book_tapped", {
      stay_id: id,
      price_per_night: property?.pricePerNight ?? null,
      has_dates: Boolean(selection.checkIn && selection.checkOut),
      source: "details",
    });
    setBookingOpen(true);
  };

  // --- not ready yet, or nothing to show ---
  if (!property) {
    const failed = status === "error" || status === "notFound";
    return (
      <View className="flex-1 bg-surface" style={{ paddingTop: insets.top + 8 }}>
        <View className="px-4">
          <RoundButton label="Back" onPress={goBack}>
            <ChevronLeft size={22} color={colors.ink} accessible={false} />
          </RoundButton>
        </View>
        <View className="flex-1 items-center justify-center gap-3 px-8">
          {failed ? (
            <>
              <View className="size-16 items-center justify-center rounded-full bg-lavender-tint">
                <WifiOff size={26} color={colors.ink} accessible={false} />
              </View>
              <Text className="font-jakarta-extrabold text-heading text-ink">
                {status === "notFound" ? "This stay isn't available" : "Couldn't load this stay"}
              </Text>
              <Text className="text-center font-jakarta text-caption text-muted">
                {status === "notFound" ? "It may have been removed." : "Check your connection and try again."}
              </Text>
              {status === "error" ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Try again"
                  onPress={retry}
                  className="mt-2 h-12 flex-row items-center gap-2 rounded-full bg-primary px-6 active:opacity-80"
                >
                  <RotateCw size={18} color={colors.ink} accessible={false} />
                  <Text className="font-jakarta-semibold text-caption text-ink">Try again</Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <ActivityIndicator color={colors.ink} />
          )}
        </View>
      </View>
    );
  }

  const photos = detail?.photos.length ? detail.photos : [{ url: property.image, alt: property.title }];
  // With dates chosen the bar shows the real total. Without dates it shows a sample stay, and says how many nights.
  const chosenNights = selection.checkIn && selection.checkOut ? nightsBetween(selection.checkIn, selection.checkOut) : 0;
  const sample = sampleTotal(property.pricePerNight, detail?.minNights ?? 1, detail?.cleaningFee ?? null);
  const nights = chosenNights > 0 ? chosenNights : sample.nights;
  const total =
    chosenNights > 0
      ? priceBreakdown(property.pricePerNight, chosenNights, detail?.cleaningFee ?? null).total
      : sample.total;

  // Up to four highlights: pets first when allowed, then the stay's own amenities.
  const highlights: { key: string; label: string; icon: LucideIcon }[] = [
    ...(property.petsAllowed ? [{ key: "pets", label: "Pet Friendly", icon: PawPrint }] : []),
    ...property.amenities.map((a) => ({ key: a, label: AMENITY_LABELS[a], icon: AMENITY_ICONS[a] })),
  ].slice(0, 4);

  const onGalleryEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setPhotoIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  const toggleSaved = () => {
    posthog?.capture(saved ? "stay_unsaved" : "stay_saved", { stay_id: property.id, source: "details" });
    setSaved((v) => !v);
  };

  const share = () => {
    Share.share({ message: `${property.title} in ${property.city}, ${property.state}, on Explorer` }).catch(() => {});
  };

  const detailsFailed = status === "error";
  const loadingMore = status === "loading";

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* photo gallery */}
        <View style={{ height: HERO_HEIGHT }}>
          <FlatList
            data={photos}
            keyExtractor={(p, i) => `${p.url}-${i}`}
            horizontal
            pagingEnabled
            scrollEnabled={photos.length > 1}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onGalleryEnd}
            renderItem={({ item }) => (
              <View style={{ width, height: HERO_HEIGHT }}>
                <StayImage uri={item.url} alt={item.alt} className="absolute inset-0" />
              </View>
            )}
          />

          <View
            pointerEvents="box-none"
            className="absolute left-4 right-4 flex-row items-center justify-between"
            style={{ top: insets.top + 8 }}
          >
            <RoundButton label="Back" onPress={goBack}>
              <ChevronLeft size={22} color={colors.ink} accessible={false} />
            </RoundButton>
            <View className="flex-row gap-3">
              <RoundButton label="Share this stay" onPress={share}>
                <Share2 size={19} color={colors.ink} accessible={false} />
              </RoundButton>
              <SaveButton saved={saved} onToggle={toggleSaved} title={property.title} />
            </View>
          </View>

          {photos.length > 1 ? (
            <View
              pointerEvents="none"
              accessibilityLabel={`Photo ${photoIndex + 1} of ${photos.length}`}
              className="absolute bottom-10 right-4 rounded-full px-3 py-1.5"
              style={{ backgroundColor: "rgba(11,11,26,0.6)" }}
            >
              <Text className="font-jakarta-semibold text-caption text-surface">
                {photoIndex + 1}/{photos.length}
              </Text>
            </View>
          ) : null}
        </View>

        {/* the white sheet that overlaps the photo */}
        <View className="-mt-7 gap-5 rounded-t-[28px] bg-surface px-5 pt-6">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1 gap-2">
              <Text accessibilityRole="header" className="font-jakarta-extrabold text-[30px] leading-[34px] text-ink">
                {property.title}
              </Text>
              <View className="flex-row items-center gap-1">
                <MapPin size={15} color={colors.ink} accessible={false} />
                <Text numberOfLines={1} className="flex-1 font-jakarta-medium text-caption text-ink">
                  {property.city}, {property.state}
                </Text>
              </View>
            </View>
            <View
              accessible
              accessibilityLabel={`Rated ${property.rating.toFixed(1)} from ${property.reviewCount} reviews`}
              className="items-center rounded-2xl bg-canvas px-3 py-2"
            >
              <View className="flex-row items-center gap-1">
                <Star size={16} color={colors.primary} fill={colors.primary} accessible={false} />
                <Text className="font-jakarta-extrabold text-body text-ink">{property.rating.toFixed(1)}</Text>
              </View>
              <Text className="font-jakarta text-xs text-muted">({property.reviewCount})</Text>
            </View>
          </View>

          {highlights.length > 0 ? (
            <View className="flex-row justify-between">
              {highlights.map((h) => (
                <View key={h.key} className="flex-1 items-center gap-1.5">
                  <h.icon size={24} color={colors.ink} strokeWidth={1.8} accessible={false} />
                  <Text numberOfLines={1} className="font-jakarta-medium text-xs text-ink">
                    {h.label}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <View className="gap-3">
            {detail ? (
              <>
                <InfoCard
                  icon={MessageSquareText}
                  title="Ask about this stay"
                  subtitle="House rules, pets, check-in and more"
                  onPress={() => router.push({ pathname: "/ask/[id]", params: { id } })}
                />
                {detail.cancellation ? (
                  <InfoCard
                    icon={FileText}
                    title={cancellationHeadline(detail.cancellation).title}
                    subtitle={cancellationHeadline(detail.cancellation).subtitle}
                    onPress={() => setSheet("cancellation")}
                  />
                ) : null}
              </>
            ) : loadingMore ? (
              <>
                <CardPlaceholder />
                <CardPlaceholder />
              </>
            ) : null}

            {detailsFailed ? (
              <View className="items-center gap-3 rounded-3xl bg-canvas p-5">
                <Text className="text-center font-jakarta text-caption text-muted">
                  Couldn't load the host and policies.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Try again"
                  onPress={retry}
                  className="h-11 flex-row items-center gap-2 rounded-full bg-primary px-5 active:opacity-80"
                >
                  <RotateCw size={16} color={colors.ink} accessible={false} />
                  <Text className="font-jakarta-semibold text-caption text-ink">Try again</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {detail?.host ? (
            <PressableScale
              onPress={() => setSheet("host")}
              feedback="highlight"
              accessibilityRole="button"
              accessibilityLabel={`Hosted by ${detail.host.name.split(" ")[0]}. ${hostSubtitle(detail.host)}`}
            >
              <View className="flex-row items-center gap-3">
                {detail.host.photoUrl ? (
                  <Image
                    source={{ uri: detail.host.photoUrl }}
                    alt={detail.host.name}
                    contentFit="cover"
                    style={{ width: 56, height: 56, borderRadius: 28 }}
                  />
                ) : (
                  <Avatar name={detail.host.name} photoUrl={detail.host.photoUrl} size={56} />
                )}
                <View className="flex-1 gap-0.5">
                  <Text className="font-jakarta-bold text-body text-ink">
                    Hosted by {detail.host.name.split(" ")[0]}
                  </Text>
                  <View className="flex-row items-center gap-1">
                    <BadgeCheck size={15} color={detail.host.verified ? colors.ink : colors.muted} accessible={false} />
                    <Text className="font-jakarta text-caption text-muted">{hostSubtitle(detail.host)}</Text>
                  </View>
                </View>
                <ChevronRight size={20} color={colors.ink} accessible={false} />
              </View>
            </PressableScale>
          ) : loadingMore ? (
            <View className="h-14 rounded-3xl bg-canvas" />
          ) : null}
        </View>
      </ScrollView>

      {/* always-visible price and Book button */}
      <View
        className="flex-row items-center justify-between gap-4 border-t border-canvas bg-surface px-5 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <View className="flex-1 gap-0.5">
          <Text className="font-jakarta-extrabold text-[24px] text-ink">
            {formatNaira(property.pricePerNight)} <Text className="font-jakarta text-caption text-muted">/ night</Text>
          </Text>
          <Text numberOfLines={1} className="font-jakarta text-caption text-muted">
            {formatNaira(total)} total · {nights} nights
          </Text>
        </View>
        <PressableScale
          onPress={openBooking}
          accessibilityRole="button"
          accessibilityLabel="Book this stay"
          className="rounded-full"
        >
          <View className="h-14 items-center justify-center rounded-full bg-primary px-8">
            <Text className="font-jakarta-extrabold text-body text-ink">Book this stay</Text>
          </View>
        </PressableScale>
      </View>

      <BookingSheet
        visible={bookingOpen}
        detail={detail}
        property={property}
        selection={selection}
        onChange={setSelection}
        onClose={() => setBookingOpen(false)}
        onSaved={() => setSelection(emptySelection)}
      />

      <PolicySheet kind={sheet} detail={detail} property={property} onClose={() => setSheet(null)} />
    </View>
  );
}
