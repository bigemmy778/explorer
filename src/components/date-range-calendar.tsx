import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { addDays, dayLabel, fromKey, monthCells, monthTitle, todayKey, WEEKDAY_HEADERS, type DateKey } from "@/lib/trips/dates";
import { MAX_ADVANCE_DAYS } from "@/lib/trips/booking";
import { colors } from "@/theme/colors";

// A small month calendar for picking a check-in and a check-out day. No extra package.
// First tap sets check-in, the next later day sets check-out, tapping again starts over.

function chooseDay(day: DateKey, checkIn: DateKey | null, checkOut: DateKey | null): [DateKey | null, DateKey | null] {
  if (!checkIn || checkOut) return [day, null];
  if (day <= checkIn) return [day, null];
  return [checkIn, day];
}

export function DateRangeCalendar({
  checkIn,
  checkOut,
  onChange,
}: {
  checkIn: DateKey | null;
  checkOut: DateKey | null;
  onChange: (checkIn: DateKey | null, checkOut: DateKey | null) => void;
}) {
  const today = todayKey();
  const lastDay = addDays(today, MAX_ADVANCE_DAYS);
  const start = fromKey(checkIn ?? today);
  const [view, setView] = useState({ year: start.getFullYear(), month: start.getMonth() });

  const now = fromKey(today);
  const last = fromKey(lastDay);
  const canGoBack = view.year > now.getFullYear() || (view.year === now.getFullYear() && view.month > now.getMonth());
  const canGoForward = view.year < last.getFullYear() || (view.year === last.getFullYear() && view.month < last.getMonth());

  const cells = useMemo(() => monthCells(view.year, view.month), [view]);
  const weeks = useMemo(() => {
    const rows: (DateKey | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  }, [cells]);

  const step = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1, 12);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <View>
      <View className="mb-2 flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          accessibilityState={{ disabled: !canGoBack }}
          disabled={!canGoBack}
          onPress={() => step(-1)}
          hitSlop={8}
          className={`size-10 items-center justify-center rounded-full bg-canvas active:opacity-70 ${canGoBack ? "" : "opacity-30"}`}
        >
          <ChevronLeft size={18} color={colors.ink} accessible={false} />
        </Pressable>
        <Text accessibilityRole="header" className="font-jakarta-bold text-body text-ink">
          {monthTitle(view.year, view.month)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          accessibilityState={{ disabled: !canGoForward }}
          disabled={!canGoForward}
          onPress={() => step(1)}
          hitSlop={8}
          className={`size-10 items-center justify-center rounded-full bg-canvas active:opacity-70 ${canGoForward ? "" : "opacity-30"}`}
        >
          <ChevronRight size={18} color={colors.ink} accessible={false} />
        </Pressable>
      </View>

      <View className="flex-row">
        {WEEKDAY_HEADERS.map((d, i) => (
          <View key={i} className="flex-1 items-center py-2" accessible={false}>
            <Text className="font-jakarta-semibold text-caption text-muted">{d}</Text>
          </View>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} className="flex-row">
          {week.map((day, di) => {
            if (!day) return <View key={di} className="h-11 flex-1" />;
            const disabled = day < today || day > lastDay;
            const isStart = day === checkIn;
            const isEnd = day === checkOut;
            const inside = Boolean(checkIn && checkOut && day > checkIn && day < checkOut);
            const state = isStart ? "check-in" : isEnd ? "check-out" : inside ? "in your stay" : "";
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityLabel={`${dayLabel(day)}${state ? `, ${state}` : ""}`}
                accessibilityState={{ disabled, selected: isStart || isEnd }}
                disabled={disabled}
                onPress={() => {
                  const [a, b] = chooseDay(day, checkIn, checkOut);
                  onChange(a, b);
                }}
                className={`h-11 flex-1 items-center justify-center ${inside ? "bg-lavender-tint" : ""} ${disabled ? "opacity-30" : ""}`}
              >
                <View
                  className={`size-10 items-center justify-center rounded-full ${isStart || isEnd ? "bg-primary" : ""} ${
                    day === today && !isStart && !isEnd ? "border border-ink" : ""
                  }`}
                >
                  <Text className={`font-jakarta-semibold text-body text-ink ${isStart || isEnd ? "font-jakarta-bold" : ""}`}>
                    {Number(day.slice(8))}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
