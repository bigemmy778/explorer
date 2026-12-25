import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowUp, ChevronLeft, FileText, MessageSquareText, RotateCw, WifiOff } from "lucide-react-native";
import { FilterChip } from "@/components/filter-chip";
import { answerFor, matchTopic, TOPICS, unknownAnswer, type AnswerCard, type TopicId } from "@/lib/ask/answers";
import { posthog } from "@/lib/posthog";
import { useStay } from "@/lib/sanity/use-stay";
import { colors } from "@/theme/colors";

// "Ask about this stay". Sample chat with no backend: every reply is one answer card (topic, a headline, a few
// facts, and a label saying where it came from), built from the stay's own Sanity data in lib/ask/answers.ts.

const REPLY_DELAY_MS = 450;

type Item =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "answer"; card: AnswerCard }
  | { id: string; kind: "typing" };

function UserBubble({ text }: { text: string }) {
  return (
    <View className="items-end pl-12">
      <View className="rounded-3xl rounded-br-lg bg-primary px-4 py-3">
        <Text className="font-jakarta-medium text-body text-ink">{text}</Text>
      </View>
    </View>
  );
}

// One reply = one card: topic title, the short answer, a few facts, and the source label.
function AnswerCardView({ card }: { card: AnswerCard }) {
  return (
    <View className="pr-6">
      <View
        accessible
        accessibilityLabel={`${card.topic}. ${card.headline}. ${card.facts.map((f) => `${f.label} ${f.value}`).join(". ")}. ${card.source}`}
        className="gap-3 rounded-3xl rounded-bl-lg bg-lavender-tint p-4"
      >
        <View className="self-start rounded-full bg-surface px-3 py-1">
          <Text className="font-jakarta-bold text-caption text-ink">{card.topic}</Text>
        </View>

        <Text className="font-jakarta-bold text-body text-ink">{card.headline}</Text>

        {card.facts.length > 0 ? (
          <View className="gap-2">
            {card.facts.map((fact, i) => (
              <View key={`${fact.label}-${i}`} className="flex-row items-start justify-between gap-4">
                <Text className="font-jakarta text-caption text-muted">{fact.label}</Text>
                <Text className="max-w-[65%] text-right font-jakarta-semibold text-caption text-ink">{fact.value}</Text>
              </View>
            ))}
          </View>
        ) : null}

        <View className="flex-row items-center gap-1.5 self-start rounded-full bg-surface px-3 py-1.5">
          <FileText size={13} color={colors.muted} accessible={false} />
          <Text className="font-jakarta-medium text-caption text-muted">{card.source}</Text>
        </View>
      </View>
    </View>
  );
}

function TypingBubble() {
  return (
    <View className="pr-6">
      <View className="self-start rounded-3xl rounded-bl-lg bg-lavender-tint px-4 py-3">
        <Text className="font-jakarta-medium text-caption text-muted">Checking this listing…</Text>
      </View>
    </View>
  );
}

export default function AskAboutStay() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { detail, status, retry } = useStay(id);

  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState("");
  const listRef = useRef<FlatList<Item>>(null);
  const counter = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/home"));
  const nextId = () => `m${(counter.current += 1)}`;

  const ask = useCallback(
    (question: string, via: "chip" | "typed", chosen?: TopicId) => {
      const text = question.trim();
      if (!text || !detail) return;

      const topic = chosen ?? matchTopic(text);
      // Only topic names are sent to PostHog, never the text someone typed.
      posthog?.capture("stay_ask_question", { stay_id: id, topic: topic ?? "unknown", via, matched: topic !== null });

      const typingId = nextId();
      setItems((prev) => [...prev, { id: nextId(), kind: "user", text }, { id: typingId, kind: "typing" }]);

      timers.current.push(
        setTimeout(() => {
          const card = topic ? answerFor(topic, detail) : unknownAnswer();
          setItems((prev) => prev.map((it) => (it.id === typingId ? { id: typingId, kind: "answer", card } : it)));
        }, REPLY_DELAY_MS),
      );
    },
    [detail, id],
  );

  const send = () => {
    const text = draft;
    setDraft("");
    ask(text, "typed");
  };

  const header = (
    <View className="flex-row items-center gap-3 px-6 pb-3" style={{ paddingTop: insets.top + 8 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={goBack}
        className="size-12 items-center justify-center rounded-full bg-canvas active:opacity-70"
      >
        <ChevronLeft size={22} color={colors.ink} accessible={false} />
      </Pressable>
      <View className="flex-1">
        <Text className="font-jakarta-bold text-[20px] text-ink">Ask about this stay</Text>
        {detail ? (
          <Text numberOfLines={1} className="font-jakarta text-caption text-muted">
            {detail.property.title}
          </Text>
        ) : null}
      </View>
    </View>
  );

  if (!detail) {
    const failed = status === "error" || status === "notFound";
    return (
      <View className="flex-1 bg-surface">
        {header}
        <View className="flex-1 items-center justify-center gap-3 px-8">
          {failed ? (
            <>
              <View className="size-16 items-center justify-center rounded-full bg-lavender-tint">
                <WifiOff size={26} color={colors.ink} accessible={false} />
              </View>
              <Text className="text-center font-jakarta-bold text-body text-ink">
                {status === "notFound" ? "We couldn't find this stay" : "Couldn't load this stay"}
              </Text>
              {status === "error" ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Try again"
                  onPress={retry}
                  className="h-12 flex-row items-center gap-2 rounded-full bg-primary px-6 active:opacity-70"
                >
                  <RotateCw size={18} color={colors.ink} accessible={false} />
                  <Text className="font-jakarta-bold text-body text-ink">Try again</Text>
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

  const busy = items.some((it) => it.kind === "typing");

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-surface"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {header}

      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(it) => it.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        contentContainerClassName="gap-3 px-6 pb-4 pt-2"
        ListHeaderComponent={
          <View className="mb-2 gap-1">
            <Text className="font-jakarta-medium text-body text-ink">
              Tap a topic or type a question. Answers come from this listing.
            </Text>
          </View>
        }
        renderItem={({ item }) =>
          item.kind === "user" ? (
            <UserBubble text={item.text} />
          ) : item.kind === "answer" ? (
            <AnswerCardView card={item.card} />
          ) : (
            <TypingBubble />
          )
        }
      />

      <View className="gap-3 bg-surface pt-2" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-2 px-6"
        >
          {TOPICS.map((t) => (
            <FilterChip
              key={t.id}
              label={t.label}
              disabled={busy}
              onPress={() => ask(t.question, "chip", t.id)}
            />
          ))}
        </ScrollView>

        <View className="px-6">
          <View className="h-14 flex-row items-center gap-3 rounded-full bg-lavender-tint pl-5 pr-2">
            <MessageSquareText size={20} color={colors.ink} accessible={false} />
            <TextInput
              accessibilityLabel="Ask a question about this stay"
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={send}
              returnKeyType="send"
              blurOnSubmit={false}
              placeholder="Ask about this stay"
              placeholderTextColor={colors.muted}
              className="flex-1 p-0 font-jakarta-medium text-body text-ink"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send question"
              accessibilityState={{ disabled: draft.trim().length === 0 || busy }}
              disabled={draft.trim().length === 0 || busy}
              onPress={send}
              className={`size-10 items-center justify-center rounded-full bg-primary active:opacity-70 ${
                draft.trim().length === 0 || busy ? "opacity-40" : ""
              }`}
            >
              <ArrowUp size={20} color={colors.ink} accessible={false} />
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
