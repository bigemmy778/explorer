import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Stack } from "expo-router";
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  ChevronRight,
  CreditCard,
  FileText,
  Heart,
  House,
  Landmark,
  List,
  Lock,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  Search,
  Settings,
  Share,
  SlidersHorizontal,
  Star,
  TreePine,
  User,
  Waves,
  type LucideIcon,
} from "lucide-react-native";
import { Button } from "@/components/button";
import { IconButton } from "@/components/icon-button";
import { TextField } from "@/components/text-field";
import { Chip } from "@/components/chip";
import { Badge } from "@/components/badge";
import { Alert } from "@/components/alert";
import { Toggle } from "@/components/toggle";
import { Stepper } from "@/components/stepper";
import { SegmentedControl } from "@/components/segmented-control";
import { Icon } from "@/components/icon";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-4 rounded-card bg-surface p-6">
      <Text className="font-jakarta-bold text-caption text-muted">{title}</Text>
      {children}
    </View>
  );
}

const swatches = [
  { name: "Primary Yellow", hex: "#FFC929", className: "bg-primary" },
  { name: "Lavender", hex: "#C3B8FF", className: "bg-lavender" },
  { name: "Text Primary", hex: "#0B0B1A", className: "bg-ink" },
  { name: "Text Secondary", hex: "#6B7280", className: "bg-muted" },
  { name: "Surface White", hex: "#FFFFFF", className: "bg-surface border border-line" },
  { name: "Surface Gray", hex: "#F6F7FA", className: "bg-canvas border border-line" },
  { name: "Border Gray", hex: "#EEEEF2", className: "bg-line" },
  { name: "Lavender tint", hex: "#EDEAFF", className: "bg-lavender-tint" },
  { name: "Success tint", hex: "#E3F5E8", className: "bg-success-tint" },
  { name: "Danger tint", hex: "#FDE4E7", className: "bg-danger-tint" },
];

const icons: [LucideIcon, string][] = [
  [House, "home"],
  [Search, "search"],
  [Heart, "heart"],
  [Calendar, "calendar"],
  [User, "user"],
  [Settings, "settings"],
  [MapPin, "map-pin"],
  [SlidersHorizontal, "sliders"],
];

const categories: [string, LucideIcon][] = [
  ["All Stays", House],
  ["Cabins", TreePine],
  ["Beach", Waves],
  ["City", Building2],
  ["Villas", Landmark],
];

export default function DesignSystem() {
  const [filters, setFilters] = useState<string[]>(["Cabins"]);
  const [category, setCategory] = useState("All Stays");
  const [view, setView] = useState<"list" | "map">("list");
  const [pets, setPets] = useState(true);
  const [guests, setGuests] = useState(2);
  const [success, setSuccess] = useState(true);
  const [error, setError] = useState(true);

  const toggleFilter = (f: string) =>
    setFilters((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));
  const [favorite, setFavorite] = useState(false);

  return (
    <>
      <Stack.Screen options={{ title: "Design system" }} />
      <ScrollView
        className="flex-1 bg-canvas"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="gap-6 p-4 pb-12"
      >
        <Section title="01 Brand">
          <Text className="font-jakarta-black text-display text-ink">explorer</Text>
          <Text className="font-jakarta text-body text-muted">
            Find unforgettable places for every kind of trip.
          </Text>
        </Section>

        <Section title="02 Color palette">
          <View className="flex-row flex-wrap gap-4">
            {swatches.map((s) => (
              <View key={s.name} className="w-[45%] gap-1.5">
                <View className={`h-16 rounded-input ${s.className}`} />
                <Text className="font-jakarta-bold text-caption text-ink">{s.name}</Text>
                <Text className="font-jakarta-medium text-caption text-muted">{s.hex}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="03 Typography">
          <Text className="font-jakarta-extrabold text-display text-ink">Find your next stay</Text>
          <Text className="font-jakarta-bold text-heading text-ink">Modern Cabin with Hot Tub</Text>
          <Text className="font-jakarta text-body text-ink">
            From mountain cabins to oceanfront villas, Explorer helps you find unforgettable places for every kind of trip.
          </Text>
          <Text className="font-jakarta-medium text-caption text-muted">Lake Arrowhead, CA</Text>
          <Button title="Book this stay" className="self-start" />
        </Section>

        <Section title="04 Buttons">
          <Button title="Book this stay" trailingIcon={ArrowRight} />
          <Button title="Continue with Google" variant="secondary" />
          <Button title="Loading" loading />
          <Button title="Disabled" disabled />
          <View className="flex-row gap-4">
            <IconButton icon={Heart} label="Save to favorites" />
            <IconButton icon={Share} label="Share" />
            <IconButton icon={Search} label="Search" />
            <IconButton icon={Bookmark} label="Bookmark" />
          </View>
        </Section>

        <Section title="05 Input fields">
          <TextField
            icon={Search}
            defaultValue="Cabins in California"
            accessibilityLabel="Search"
            trailing={<Icon icon={SlidersHorizontal} />}
          />
          <TextField icon={User} placeholder="Enter your name" accessibilityLabel="Name" />
          <TextField icon={Lock} placeholder="Password" secureTextEntry accessibilityLabel="Password" />
          <Text className="font-jakarta-medium text-caption text-muted">
            Tap a field to see the lavender focused state.
          </Text>
        </Section>

        <Section title="06 Filter chips">
          <View className="flex-row flex-wrap gap-3">
            {["Cabins", "Under $300", "Pet Friendly", "Quiet"].map((f) => (
              <Chip key={f} label={f} selected={filters.includes(f)} onPress={() => toggleFilter(f)} />
            ))}
          </View>
          <View className="flex-row flex-wrap gap-3">
            {categories.map(([label, icon]) => (
              <Chip
                key={label}
                label={label}
                icon={icon}
                tone="yellow"
                selected={category === label}
                onPress={() => setCategory(label)}
              />
            ))}
          </View>
        </Section>

        <Section title="07 Listing card">
          <View className="gap-3 rounded-card border border-line bg-surface p-3 shadow-raised">
            {/* Placeholder: replace with an expo-image photo when real content exists. */}
            <View className="h-44 items-end justify-start rounded-input bg-ink p-3">
              <IconButton
                icon={Heart}
                label={favorite ? "Remove from favorites" : "Save to favorites"}
                active={favorite}
                onPress={() => setFavorite((prev) => !prev)}
                className="size-11 bg-surface"
              />
            </View>
            <View className="gap-1.5 px-1 pb-1">
              <Text className="font-jakarta-bold text-heading text-ink">Modern Cabin with Hot Tub</Text>
              <View className="flex-row items-center gap-1.5">
                <Icon icon={MapPin} size={16} color="#6B7280" />
                <Text className="font-jakarta-medium text-caption text-muted">Lake Arrowhead, CA</Text>
              </View>
              <View className="flex-row items-center gap-1.5">
                <Icon icon={Star} size={16} color="#FFC929" />
                <Text className="font-jakarta-bold text-caption text-ink">4.9 (342)</Text>
              </View>
              <View className="flex-row gap-2 py-1">
                <Badge label="Hot Tub" tone="lavender" />
                <Badge label="Pet Friendly" tone="lavender" />
              </View>
              <Text className="font-jakarta-bold text-heading text-ink">
                $280 <Text className="font-jakarta-medium text-caption text-muted">/ night</Text>
              </Text>
            </View>
          </View>
        </Section>

        <Section title="08 Policy card">
          {[
            { icon: MessageSquare, title: "Ask about policies", sub: "Cancellation, pets, check-in and more" },
            { icon: FileText, title: "Free cancellation", sub: "Full refund before the cutoff date" },
          ].map((p) => (
            <Pressable
              key={p.title}
              accessibilityRole="button"
              accessibilityLabel={p.title}
              className="min-h-16 flex-row items-center gap-4 rounded-input bg-lavender-tint p-3.5 active:opacity-70"
            >
              <View className="size-11 items-center justify-center rounded-xl bg-lavender">
                <Icon icon={p.icon} size={22} />
              </View>
              <View className="flex-1">
                <Text className="font-jakarta-bold text-body text-ink">{p.title}</Text>
                <Text className="font-jakarta-medium text-caption text-muted">{p.sub}</Text>
              </View>
              <Icon icon={ChevronRight} />
            </Pressable>
          ))}
        </Section>

        <Section title="09 Profile row">
          {[
            { icon: User, label: "Personal info" },
            { icon: CreditCard, label: "Payment methods" },
            { icon: Briefcase, label: "Trips" },
          ].map((r, i, all) => (
            <Pressable
              key={r.label}
              accessibilityRole="button"
              accessibilityLabel={r.label}
              className={`min-h-14 flex-row items-center gap-4 active:opacity-70 ${i < all.length - 1 ? "border-b border-line" : ""
                }`}
            >
              <Icon icon={r.icon} size={22} />
              <Text className="flex-1 font-jakarta-semibold text-body text-ink">{r.label}</Text>
              <Icon icon={ChevronRight} color="#6B7280" />
            </Pressable>
          ))}
        </Section>

        <Section title="10 Bottom navigation">
          {/* Translucent bar for now. A real blur (expo-glass-effect) comes with the navigation feature. */}
          <View className="flex-row justify-between rounded-full border border-surface bg-glass p-2 shadow-overlay">
            {(
              [
                [House, "Home", true],
                [Search, "Search", false],
                [Calendar, "Trips", false],
                [User, "Profile", false],
              ] as [LucideIcon, string, boolean][]
            ).map(([glyph, label, on]) => (
              <Pressable
                key={label}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: on }}
                className={`h-16 w-[22%] items-center justify-center gap-0.5 rounded-full ${on ? "bg-primary" : ""}`}
              >
                <Icon icon={glyph} size={22} />
                <Text className="font-jakarta-semibold text-xs text-ink">{label}</Text>
              </Pressable>
            ))}
          </View>
        </Section>

        <Section title="11 Iconography">
          <View className="flex-row flex-wrap gap-4">
            {icons.map(([glyph, name]) => (
              <View key={name} className="w-[20%] items-center gap-1.5">
                <View className="size-14 items-center justify-center rounded-input bg-canvas">
                  <Icon icon={glyph} size={24} />
                </View>
                <Text className="font-jakarta-medium text-xs text-muted">{name}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="12 Segmented control">
          <SegmentedControl
            value={view}
            onChange={setView}
            options={[
              { value: "list", label: "List", icon: List },
              { value: "map", label: "Map", icon: MapIcon },
            ]}
          />
        </Section>

        <Section title="13 Toggle and stepper">
          <View className="flex-row items-center gap-4">
            <Toggle value={pets} onValueChange={setPets} label="Pets allowed" />
            <Text className="font-jakarta text-body text-ink">Pets allowed</Text>
          </View>
          <View className="flex-row items-center gap-4">
            <Stepper value={guests} onChange={setGuests} min={1} max={16} label="guests" />
            <Text className="font-jakarta text-body text-ink">Guests</Text>
          </View>
        </Section>

        <Section title="14 Status and alerts">
          {success ? (
            <Alert kind="success" message="Account created successfully" onDismiss={() => setSuccess(false)} />
          ) : null}
          {error ? (
            <Alert kind="error" message="Something went wrong. Please try again." onDismiss={() => setError(false)} />
          ) : null}
          {!success && !error ? (
            <Button
              title="Show alerts again"
              variant="secondary"
              onPress={() => {
                setSuccess(true);
                setError(true);
              }}
            />
          ) : null}
        </Section>

        <Section title="15 Tags and badges">
          <View className="flex-row flex-wrap gap-2.5">
            <Badge label="Guest favorite" tone="yellow" icon={Star} />
            <Badge label="New" tone="green" />
            <Badge label="20% off" tone="pink" />
            <Badge label="Superhost" tone="lavender" />
          </View>
        </Section>
      </ScrollView>
    </>
  );
}
