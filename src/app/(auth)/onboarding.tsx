import { useState } from "react";
import {
  Alert as RNAlert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { Image } from "expo-image";
import { Stack, useRouter } from "expo-router";
import { ArrowRight, MapPin } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/button";
import { GlassPill } from "@/components/glass-pill";
import { Icon } from "@/components/icon";
import { colors } from "@/theme/colors";
import { slides } from "@/data/onboarding-slides";
// 1. at the top with the other imports
import { useAuth } from "@/lib/auth/auth-provider";
import { messageFrom } from "@/lib/auth/errors";

const googleLogo = require("@/assets/images/google-logo.png");

export default function Onboarding() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [photoHeight, setPhotoHeight] = useState(0);
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  // 2. inside `export default function Onboarding() {`, next to `const router = useRouter();`
  const { signInWithProvider } = useAuth();

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(Math.min(Math.max(next, 0), slides.length - 1));
  };

  return (
    <View className="flex-1 bg-surface">
      <Stack.Screen options={{ headerShown: false }} />

      {/* Photo area: swipeable, fills the space above the white sheet */}
      <View className="flex-1" onLayout={(e) => setPhotoHeight(e.nativeEvent.layout.height)}>
        {photoHeight > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            bounces={false}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScrollEnd}
            style={StyleSheet.absoluteFill}
          >
            {slides.map((s) => (
              <View key={s.id} className="bg-lavender-tint" style={{ width, height: photoHeight }}>
                <Image
                  source={{ uri: s.imageUri }}
                  contentFit="cover"
                  transition={300}
                  alt={s.imageAlt}
                  style={{ width, height: photoHeight }}
                />
              </View>
            ))}
          </ScrollView>
        ) : null}

        {/* Top row: wordmark and Skip */}
        <View
          pointerEvents="box-none"
          className="absolute left-0 right-0 top-0 flex-row items-center justify-between px-6"
          style={{ paddingTop: insets.top + 8 }}
        >
          <GlassPill>
            <Text className="font-jakarta-black text-[28px] text-surface">explorer</Text>
          </GlassPill>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            onPress={() => router.push("/sign-in")}
            className="h-9 items-center justify-center rounded-full bg-glass px-4 active:opacity-70"
          >
            <Text className="font-jakarta-semibold text-caption text-ink">Skip</Text>
          </Pressable>
        </View>

        {/* Location pill, sits just above the curve of the sheet */}
        <View
          pointerEvents="none"
          className="absolute bottom-16 left-6 h-10 flex-row items-center gap-2 rounded-full bg-scrim px-4"
        >
          <Icon icon={MapPin} size={16} color={colors.surface} />
          <Text className="font-jakarta-medium text-caption text-surface">{slide.place}</Text>
        </View>
      </View>

      {/* White sheet */}
      <View
        className="-mt-10 rounded-t-[40px] bg-surface px-6 pt-6"
        style={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
      >
        <View
          accessible
          accessibilityLabel={`Slide ${index + 1} of ${slides.length}`}
          className="mb-5 flex-row gap-2"
        >
          {slides.map((s, i) => (
            <View key={s.id} className={`h-1 w-8 rounded-full ${i === index ? "bg-lavender" : "bg-line"}`} />
          ))}
        </View>

        <Text accessibilityRole="header" className="min-h-[76px] font-jakarta-extrabold text-title text-ink">
          {slide.title}
        </Text>
        <Text className="mt-3 min-h-[66px] font-jakarta text-body text-muted">{slide.body}</Text>

        <View className="mt-6 gap-3">
          <Button title="Get started" trailingIcon={ArrowRight} onPress={() => router.push("/sign-up")} />
          {/* Google logo asset still to be supplied: the design shows the colored G icon here. */}
          <Button
            title="Continue with Google"
            variant="secondary"
            leading={<Image source={googleLogo} contentFit="contain" style={{ width: 20, height: 20 }} />}

            onPress={() => signInWithProvider("google").catch((e) => RNAlert.alert("Google sign-in", messageFrom(e)))}
          />
        </View>
      </View>
    </View>
  );
}