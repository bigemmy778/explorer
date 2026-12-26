// Calendar-date helpers for booking. A date is a plain "YYYY-MM-DD" string (the day on the guest's own calendar),
// never a timestamp, so time zones and daylight saving can't shift a stay by a day. No imports, easy to test.

export type DateKey = string;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// The calendar starts the week on Monday.
export const WEEKDAY_HEADERS = ["M", "T", "W", "T", "F", "S", "S"];

const pad = (n: number) => String(n).padStart(2, "0");

export function toKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Noon local time, so adding or subtracting days never lands on the wrong date.
export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

export const todayKey = (): DateKey => toKey(new Date());

export function addDays(key: DateKey, days: number): DateKey {
  const date = fromKey(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
}

export function nightsBetween(checkIn: DateKey, checkOut: DateKey): number {
  return Math.round((fromKey(checkOut).getTime() - fromKey(checkIn).getTime()) / 86_400_000);
}

export function isValidKey(value: unknown): value is DateKey {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return toKey(fromKey(value)) === value;
}

export function monthTitle(year: number, month: number): string {
  return `${MONTHS[month]} ${year}`;
}

// The cells of one month as weeks of 7: null for the blanks before the 1st and after the last day.
export function monthCells(year: number, month: number): (DateKey | null)[] {
  const first = new Date(year, month, 1, 12);
  const lead = (first.getDay() + 6) % 7; // Monday = 0
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (DateKey | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${year}-${pad(month + 1)}-${pad(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function dayLabel(key: DateKey): string {
  const d = fromKey(key);
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShort(key: DateKey): string {
  const d = fromKey(key);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

// "12 – 15 Jan", "28 Jan – 2 Feb", and the year is added when it is not this year: "30 Dec 2026 – 3 Jan 2027".
export function formatRange(checkIn: DateKey, checkOut: DateKey): string {
  const a = fromKey(checkIn);
  const b = fromKey(checkOut);
  const thisYear = new Date().getFullYear();
  const withYear = a.getFullYear() !== thisYear || b.getFullYear() !== thisYear;
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()} – ${b.getDate()} ${MONTHS_SHORT[b.getMonth()]}${withYear ? ` ${b.getFullYear()}` : ""}`;
  }
  const left = `${formatShort(checkIn)}${withYear ? ` ${a.getFullYear()}` : ""}`;
  const right = `${formatShort(checkOut)}${withYear ? ` ${b.getFullYear()}` : ""}`;
  return `${left} – ${right}`;
}
