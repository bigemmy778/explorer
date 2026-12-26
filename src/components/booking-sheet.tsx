import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Check, Minus, Plus, X } from "lucide-react-native";
import { DateRangeCalendar } from "@/components/date-range-calendar";
import { PressableScale } from "@/components/pressable-scale";
import type { Property } from "@/data/properties";
import { formatNaira } from "@/lib/format";
import { posthog } from "@/lib/posthog";
import type { StayDetail } from "@/lib/sanity/stay-detail";
import { cancellationHeadline } from "@/lib/stay-text";
import { priceBreakdown, validateBooking, type Selection } from "@/lib/trips/booking";
import { formatRange, nightsBetween } from "@/lib/trips/dates";
import { addTrip, newTripId } from "@/lib/trips/store";
import { colors } from "@/theme/colors";

// "Book this stay": choose dates and guests, see the real total, and save the request to Trips.
// There is no booking backend yet, so the request is saved on this phone only and the host is NOT contacted.
// The sheet says so, in plain words, before and after saving.

export function BookingSheet({
  visible,
  detail,
  property,
  selection,
  onChange,
  onClose,
  onSaved,
}: {
  visible: boolean;
  detail: StayDetail | null;
  property: Property;
  selection: Selection;
  onChange: (next: Selection) => void;
  onClose: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<"pick" | "done" | "failed">("pick");
  const [saving, setSaving] = useState(false);

  // Each time the sheet opens it starts on the picking step.
  useEffect(() => {
    if (visible) {
      setStep("pick");
      setSaving(false);
    }
  }, [visible]);

  const minNights = detail?.minNights ?? 1;
  const cleaningFee = detail?.cleaningFee ?? null;
  const problem = validateBooking(selection, { minNights, maxGuests: property.maxGuests });
  const hasDates = Boolean(selection.checkIn && selection.checkOut);
  const nights = hasDates ? nightsBetween(selection.checkIn!, selection.checkOut!) : 0;
  const price = priceBreakdown(property.pricePerNight, nights, cleaningFee);
  const refund = detail?.cancellation ? cancellationHeadline(detail.cancellation).subtitle : null;

  const save = async () => {
    if (problem || saving || !selection.checkIn || !selection.checkOut) return;
    setSaving(true);
    const ok = await addTrip({
      id: newTripId(),
      stayId: property.id,
      title: property.title,
      city: property.city,
      state: property.state,
      image: property.image,
      checkIn: selection.checkIn,
      checkOut: selection.checkOut,
      nights,
      guests: selection.guests,
      pricePerNight: property.pricePerNight,
      cleaningFee: price.cleaning,
      total: price.total,
      cancellation: refund,
      createdAt: new Date().toISOString(),
    });
    setSaving(false);
    if (!ok) {
      setStep("failed");
      return;
    }
    posthog?.capture("booking_request_saved", {
      stay_id: property.id,
      nights,
      guests: selection.guests,
      total: price.total,
    });
    setStep("done");
    onSaved();
  };

  const stepGuests = (delta: number) =>
    onChange({ ...selection, guests: Math.min(property.maxGuests, Math.max(1, selection.guests + delta)) });

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-scrim">
        <Pressable accessibilityLabel="Close" accessibilityRole="button" onPress={onClose} style={{ flex: 1 }} />
        <View className="max-h-[92%] rounded-t-[28px] bg-surface px-6 pt-3" style={{ paddingBottom: insets.bottom + 16 }}>
          <View className="mb-3 h-1 w-10 self-center rounded-full bg-canvas" />
          <View className="mb-3 flex-row items-center justify-between gap-3">
            <Text numberOfLines={2} className="flex-1 font-jakarta-extrabold text-heading text-ink">
              {step === "done" ? "Request saved" : "Choose your dates"}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              hitSlop={8}
              className="size-10 items-center justify-center rounded-full bg-canvas active:opacity-70"
            >
              <X size={18} color={colors.ink} accessible={false} />
            </Pressable>
          </View>

          {step === "done" ? (
            <View className="items-center gap-3 py-4">
              <View className="size-16 items-center justify-center rounded-full bg-primary">
                <Check size={28} color={colors.ink} accessible={false} />
              </View>
              <Text className="text-center font-jakarta-bold text-body text-ink">
                {property.title}
                {selection.checkIn && selection.checkOut ? `, ${formatRange(selection.checkIn, selection.checkOut)}` : ""}
              </Text>
              <Text className="text-center font-jakarta text-caption text-muted">
                It's saved in Trips on this phone. Booking isn't live yet, so the host hasn't been contacted and nothing has
                been charged.
              </Text>
              <View className="mt-2 w-full gap-3">
                <PressableScale
                  onPress={() => {
                    onClose();
                    router.navigate("/trips");
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="View in Trips"
                  className="rounded-full"
                >
                  <View className="h-14 items-center justify-center rounded-full bg-primary">
                    <Text className="font-jakarta-extrabold text-body text-ink">View in Trips</Text>
                  </View>
                </PressableScale>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Done"
                  onPress={onClose}
                  className="h-12 items-center justify-center rounded-full active:opacity-70"
                >
                  <Text className="font-jakarta-bold text-body text-ink">Done</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <DateRangeCalendar
                  checkIn={selection.checkIn}
                  checkOut={selection.checkOut}
                  onChange={(checkIn, checkOut) => onChange({ ...selection, checkIn, checkOut })}
                />
                {minNights > 1 ? (
                  <Text className="mt-2 font-jakarta text-caption text-muted">Minimum stay: {minNights} nights</Text>
                ) : null}

                <View className="mt-4 flex-row items-center justify-between border-t border-canvas pt-4">
                  <View>
                    <Text className="font-jakarta-bold text-body text-ink">Guests</Text>
                    <Text className="font-jakarta text-caption text-muted">Up to {property.maxGuests}</Text>
                  </View>
                  <View className="flex-row items-center gap-4">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Fewer guests"
                      accessibilityState={{ disabled: selection.guests <= 1 }}
                      disabled={selection.guests <= 1}
                      onPress={() => stepGuests(-1)}
                      className={`size-11 items-center justify-center rounded-full bg-canvas active:opacity-70 ${selection.guests <= 1 ? "opacity-30" : ""}`}
                    >
                      <Minus size={18} color={colors.ink} accessible={false} />
                    </Pressable>
                    <Text accessibilityLiveRegion="polite" className="w-6 text-center font-jakarta-bold text-body text-ink">
                      {selection.guests}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="More guests"
                      accessibilityState={{ disabled: selection.guests >= property.maxGuests }}
                      disabled={selection.guests >= property.maxGuests}
                      onPress={() => stepGuests(1)}
                      className={`size-11 items-center justify-center rounded-full bg-canvas active:opacity-70 ${selection.guests >= property.maxGuests ? "opacity-30" : ""}`}
                    >
                      <Plus size={18} color={colors.ink} accessible={false} />
                    </Pressable>
                  </View>
                </View>

                {hasDates && nights > 0 ? (
                  <View className="mt-4 gap-2 border-t border-canvas pt-4">
                    <View className="flex-row justify-between">
                      <Text className="font-jakarta text-body text-muted">
                        {formatNaira(property.pricePerNight)} × {nights} {nights === 1 ? "night" : "nights"}
                      </Text>
                      <Text className="font-jakarta-semibold text-body text-ink">{formatNaira(price.stay)}</Text>
                    </View>
                    {price.cleaning > 0 ? (
                      <View className="flex-row justify-between">
                        <Text className="font-jakarta text-body text-muted">Cleaning fee</Text>
                        <Text className="font-jakarta-semibold text-body text-ink">{formatNaira(price.cleaning)}</Text>
                      </View>
                    ) : null}
                    <View className="flex-row justify-between pt-1">
                      <Text className="font-jakarta-extrabold text-body text-ink">Total</Text>
                      <Text className="font-jakarta-extrabold text-body text-ink">{formatNaira(price.total)}</Text>
                    </View>
                    {refund ? <Text className="pt-1 font-jakarta text-caption text-muted">{refund}</Text> : null}
                  </View>
                ) : null}

                <Text className="mt-4 font-jakarta text-caption text-muted">
                  Booking isn't live yet. Your request is saved on this phone only. The host isn't contacted and nothing is
                  charged.
                </Text>
              </ScrollView>

              <View className="gap-2 pt-3">
                {step === "failed" ? (
                  <Text accessibilityLiveRegion="polite" className="font-jakarta-semibold text-caption text-ink">
                    Couldn't save your request. Please try again.
                  </Text>
                ) : hasDates && problem ? (
                  <Text accessibilityLiveRegion="polite" className="font-jakarta-semibold text-caption text-ink">
                    {problem}
                  </Text>
                ) : null}
                <PressableScale
                  onPress={save}
                  disabled={Boolean(problem) || saving}
                  accessibilityRole="button"
                  accessibilityLabel="Request to book"
                  accessibilityState={{ disabled: Boolean(problem) || saving }}
                  className="rounded-full"
                >
                  <View
                    className={`h-14 items-center justify-center rounded-full bg-primary ${problem || saving ? "opacity-40" : ""}`}
                  >
                    <Text className="font-jakarta-extrabold text-body text-ink">
                      {saving ? "Saving…" : "Request to book"}
                    </Text>
                  </View>
                </PressableScale>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
