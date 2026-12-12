import type { ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { Stack, useCanGoBack, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "./icon-button";

// Shared frame for the sign-in and sign-up screens:
// back chevron and wordmark on top, then title, subtitle, content and a footer.
export function AuthScreen({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-surface">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          flexGrow: 1,
          gap: 24,
          paddingHorizontal: 24,
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <View className="h-11 flex-row items-center justify-between">
          {canGoBack ? (
            <IconButton
              icon={ChevronLeft}
              label="Go back"
              onPress={() => router.back()}
              className="-ml-2 size-11 bg-transparent"
            />
          ) : (
            <View className="size-11" />
          )}
          <Text className="font-jakarta-black text-[24px] text-ink">explorer</Text>
        </View>

        <View className="gap-3">
          <Text accessibilityRole="header" className="font-jakarta-extrabold text-[40px] leading-[44px] text-ink">
            {title}
          </Text>
          <Text className="font-jakarta text-caption text-muted">{subtitle}</Text>
        </View>

        <View className="gap-3">{children}</View>

        {footer ? <View className="mt-auto items-center pt-4">{footer}</View> : null}
      </ScrollView>
    </View>
  );
}
