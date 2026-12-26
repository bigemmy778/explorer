import { addDays, isValidKey, nightsBetween, todayKey, type DateKey } from "./dates";

// Rules and prices for a booking request. No UI and no storage here, so it is easy to test.

export const MAX_NIGHTS = 30;
export const MAX_ADVANCE_DAYS = 365;

export type Selection = { checkIn: DateKey | null; checkOut: DateKey | null; guests: number };

export const emptySelection: Selection = { checkIn: null, checkOut: null, guests: 1 };

export type Limits = { minNights: number; maxGuests: number };

export function priceBreakdown(pricePerNight: number, nights: number, cleaningFee: number | null) {
  const stay = pricePerNight * nights;
  const cleaning = cleaningFee ?? 0;
  return { stay, cleaning, total: stay + cleaning };
}

// Returns a plain sentence telling the guest what to fix, or null when the request is fine.
export function validateBooking(sel: Selection, limits: Limits, today: DateKey = todayKey()): string | null {
  if (!sel.checkIn || !sel.checkOut) return "Choose your check-in and check-out dates.";
  if (!isValidKey(sel.checkIn) || !isValidKey(sel.checkOut)) return "Those dates don't look right. Please choose them again.";
  if (sel.checkIn < today) return "Check-in can't be in the past.";
  if (sel.checkIn > addDays(today, MAX_ADVANCE_DAYS)) return "You can book up to a year ahead.";

  const nights = nightsBetween(sel.checkIn, sel.checkOut);
  if (nights < 1) return "Check-out must be after check-in.";
  if (nights < limits.minNights) return `This stay needs at least ${limits.minNights} nights.`;
  if (nights > MAX_NIGHTS) return `Stays are limited to ${MAX_NIGHTS} nights.`;

  if (!Number.isInteger(sel.guests) || sel.guests < 1) return "Add at least 1 guest.";
  if (sel.guests > limits.maxGuests) return `This stay sleeps up to ${limits.maxGuests} guests.`;
  return null;
}
