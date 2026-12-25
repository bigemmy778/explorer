import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BadgeCheck, X } from "lucide-react-native";
import type { Property } from "@/data/properties";
import type { StayDetail } from "@/lib/sanity/stay-detail";
import { cancellationHeadline, hostSubtitle, refundWindow, responseTime } from "@/lib/stay-text";
import { colors } from "@/theme/colors";

export type SheetKind = "rules" | "cancellation" | "host";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-start justify-between gap-4 border-b border-canvas py-3">
      <Text className="font-jakarta text-body text-muted">{label}</Text>
      <Text className="flex-1 text-right font-jakarta-semibold text-body text-ink">{value}</Text>
    </View>
  );
}

function Rules({ detail, property }: { detail: StayDetail; property: Property }) {
  const rules = detail.houseRules;
  if (!rules) return <Text className="font-jakarta text-body text-muted">The host hasn't added house rules yet.</Text>;
  return (
    <View>
      {rules.checkInFrom ? <Row label="Check-in from" value={rules.checkInFrom} /> : null}
      {rules.checkOutBy ? <Row label="Check-out by" value={rules.checkOutBy} /> : null}
      {rules.quietHours ? <Row label="Quiet hours" value={rules.quietHours} /> : null}
      <Row label="Pets" value={property.petsAllowed ? "Allowed" : "Not allowed"} />
      <Row label="Smoking" value={rules.smokingAllowed ? "Allowed" : "Not allowed"} />
      <Row label="Parties" value={rules.partiesAllowed ? "Allowed" : "Not allowed"} />
      {rules.rules.length > 0 ? (
        <View className="gap-2 pt-4">
          {rules.rules.map((rule) => (
            <View key={rule} className="flex-row gap-2">
              <Text className="font-jakarta-bold text-body text-ink">•</Text>
              <Text className="flex-1 font-jakarta text-body text-ink">{rule}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Cancellation({ detail }: { detail: StayDetail }) {
  const policy = detail.cancellation;
  if (!policy) return <Text className="font-jakarta text-body text-muted">No cancellation policy is set for this stay.</Text>;
  return (
    <View className="gap-3">
      <View className="self-start rounded-full bg-lavender-tint px-3 py-1.5">
        <Text className="font-jakarta-semibold text-caption text-ink">{policy.name}</Text>
      </View>
      <Text className="font-jakarta-bold text-body text-ink">{cancellationHeadline(policy).subtitle}</Text>
      {policy.description ? <Text className="font-jakarta text-body text-ink">{policy.description}</Text> : null}
      {policy.freeCancellationDays >= 1 && policy.partialRefundPercent > 0 ? (
        <Text className="font-jakarta text-body text-muted">
          After {refundWindow(policy.freeCancellationDays)} before check-in, {policy.partialRefundPercent}% is refunded.
        </Text>
      ) : null}
    </View>
  );
}

function HostInfo({ detail }: { detail: StayDetail }) {
  const host = detail.host;
  if (!host) return <Text className="font-jakarta text-body text-muted">Host details aren't available.</Text>;
  return (
    <View>
      <View className="mb-2 flex-row items-center gap-2">
        {host.verified ? <BadgeCheck size={18} color={colors.ink} accessible={false} /> : null}
        <Text className="font-jakarta-semibold text-body text-ink">{hostSubtitle(host)}</Text>
      </View>
      {host.joinedYear ? <Row label="Hosting since" value={String(host.joinedYear)} /> : null}
      {host.responseTimeMinutes ? <Row label="Replies" value={responseTime(host.responseTimeMinutes)} /> : null}
      {host.languages.length ? <Row label="Speaks" value={host.languages.join(", ")} /> : null}
      {host.bio ? <Text className="pt-4 font-jakarta text-body text-ink">{host.bio}</Text> : null}
    </View>
  );
}

// A bottom sheet built on the plain React Native Modal (no extra package). The OS slides it up and down.
export function PolicySheet({
  kind,
  detail,
  property,
  onClose,
}: {
  kind: SheetKind | null;
  detail: StayDetail | null;
  property: Property;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const titles: Record<SheetKind, string> = {
    rules: "House rules",
    cancellation: "Cancellation policy",
    host: detail?.host ? `Hosted by ${detail.host.name}` : "Host",
  };

  let body: ReactNode = null;
  if (kind && detail) {
    body =
      kind === "rules" ? (
        <Rules detail={detail} property={property} />
      ) : kind === "cancellation" ? (
        <Cancellation detail={detail} />
      ) : (
        <HostInfo detail={detail} />
      );
  }

  return (
    <Modal visible={kind !== null} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-scrim">
        <Pressable accessibilityLabel="Close" accessibilityRole="button" onPress={onClose} style={{ flex: 1 }} />
        <View className="max-h-[80%] rounded-t-[28px] bg-surface px-6 pt-3" style={{ paddingBottom: insets.bottom + 16 }}>
          <View className="mb-3 h-1 w-10 self-center rounded-full bg-canvas" />
          <View className="mb-2 flex-row items-center justify-between gap-3">
            <Text numberOfLines={2} className="flex-1 font-jakarta-extrabold text-heading text-ink">
              {kind ? titles[kind] : ""}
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
          <ScrollView showsVerticalScrollIndicator={false}>{body}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
