import type { AmenityKey, StayType } from "@/data/properties";

// Turns a sentence like "quiet pet friendly cabin in Jos under 100k" into hard filters
// (price, guests, type, amenities, pets, place) and leftover "soft" words used for ranking.

export type ParsedQuery = {
  maxPrice?: number;
  guests?: number;
  type?: StayType;
  amenities: AmenityKey[];
  pets: boolean;
  place?: string;
  softTerms: string[];
};

const TYPE_WORDS: [StayType, RegExp][] = [
  ["cabin", /\b(cabins?|chalets?|tree ?houses?|a-?frames?|lodges?|log homes?)\b/],
  ["beach", /\b(beach(?:front|es)?|sea ?side|waterfront|coastal)\b/],
  ["villa", /\b(villas?|mansions?|estates?)\b/],
  ["city", /\b(city|apartments?|lofts?|penthouses?|flats?|suites?|condos?|studios?)\b/],
];

const AMENITY_WORDS: [AmenityKey, RegExp][] = [
  ["generator", /\b(generator|inverter|backup power|24 ?\/? ?7 power|constant power|steady power|uninterrupted power|power)\b/],
  ["pool", /\b(pool|swimming)\b/],
  ["wifi", /\b(wi-?fi|internet)\b/],
  ["ac", /\b(ac|a\/c|air ?con(?:ditioning|ditioned)?)\b/],
  ["security", /\b(security|gated|guard(?:ed)?)\b/],
  ["parking", /\b(parking)\b/],
  ["kitchen", /\b(kitchen)\b/],
  ["gym", /\b(gym)\b/],
  ["breakfast", /\b(breakfast)\b/],
  ["oceanView", /\b(ocean|sea) ?views?\b/],
  ["mountainView", /\b(mountain|hill) ?views?\b/],
  ["bbq", /\b(bbq|barbecue|grill)\b/],
  ["workspace", /\b(workspace|desk|remote work)\b/],
];

const STOP_WORDS = new Set([
  "a", "an", "the", "with", "and", "in", "on", "at", "near", "for", "to", "of", "my", "me", "i", "we",
  "want", "need", "looking", "find", "show", "get", "stay", "stays", "place", "places", "night", "per",
  "nice", "good", "great", "some", "any", "that", "has", "have", "is", "are", "house", "houses", "home",
  "homes", "friendly", "under", "below", "than", "less", "max", "up", "around", "within", "view", "views",
]);

function toNaira(raw: string, suffix?: string): number {
  const value = parseFloat(raw.replace(/,/g, ""));
  if (Number.isNaN(value)) return NaN;
  if (suffix === "k" || suffix === "thousand") return value * 1_000;
  if (suffix === "m" || suffix === "million") return value * 1_000_000;
  return value;
}

export function parseQuery(text: string, places: string[] = []): ParsedQuery {
  let rest = ` ${text.toLowerCase()} `;
  const result: ParsedQuery = { amenities: [], pets: false, softTerms: [] };

  const take = (pattern: RegExp, onMatch: (match: RegExpMatchArray) => void) => {
    const match = rest.match(pattern);
    if (!match) return;
    onMatch(match);
    rest = rest.replace(pattern, " ");
  };

  // "under 100k", "below ₦150,000", "less than 1m", "max n80000"
  take(
    /(?:under|below|less than|max|up to|within|<)\s*(?:₦|ngn|n)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|m|million|thousand)?\b/,
    (m) => {
      const price = toNaira(m[1], m[2]);
      if (!Number.isNaN(price)) result.maxPrice = price;
    },
  );

  // "6 guests", "for 4 people", "for 6"
  take(/(\d{1,2})\s*(?:guests?|people|persons|adults)\b/, (m) => (result.guests = Number(m[1])));
  if (!result.guests) take(/\bfor\s+(\d{1,2})\b/, (m) => (result.guests = Number(m[1])));

  // pets
  take(/\b(pet[- ]?friendly|pets?|dogs?|cats?)\b/, () => (result.pets = true));

  // amenities (before types so "beach access"-style phrases don't turn into a type)
  for (const [key, pattern] of AMENITY_WORDS) {
    take(pattern, () => {
      if (!result.amenities.includes(key)) result.amenities.push(key);
    });
  }

  // type
  for (const [type, pattern] of TYPE_WORDS) {
    if (result.type) break;
    take(pattern, () => (result.type = type));
  }

  // place: longest names first so "port harcourt" wins over "port"
  const sorted = [...places].sort((a, b) => b.length - a.length);
  for (const place of sorted) {
    if (rest.includes(` ${place.toLowerCase()} `)) {
      result.place = place.toLowerCase();
      rest = rest.replace(` ${place.toLowerCase()} `, " ");
      break;
    }
  }

  result.softTerms = rest
    .split(/[^a-z0-9-]+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  return result;
}
