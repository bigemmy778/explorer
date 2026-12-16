import type { Property, StayType } from "@/data/properties";
import { parseQuery } from "./parse";

export type SortKey = "best" | "priceLow" | "priceHigh" | "rating";

export const SORT_LABELS: Record<SortKey, string> = {
  best: "Best match",
  priceLow: "Price: low to high",
  priceHigh: "Price: high to low",
  rating: "Top rated",
};

// Filters from the chips on the Search screen. They apply on top of whatever the sentence says.
export type ChipFilters = { type?: StayType; maxPrice?: number; pets?: boolean };

function placesOf(all: Property[]): string[] {
  const names = new Set<string>();
  for (const p of all) {
    names.add(p.city.toLowerCase());
    names.add(p.state.toLowerCase());
  }
  return [...names];
}

function scoreOf(p: Property, terms: string[]): number {
  let score = 0;
  const vibes = p.vibes.join(" ").toLowerCase();
  const title = p.title.toLowerCase();
  const description = p.description.toLowerCase();
  for (const term of terms) {
    // Match at the start of a word, so "moon" doesn't match "honeymoon".
    const word = new RegExp(`\\b${term.replace(/[^a-z0-9-]/g, "")}`);
    if (word.test(vibes)) score += 3;
    if (word.test(title)) score += 2;
    if (word.test(description)) score += 1;
  }
  return score;
}

export function searchStays(all: Property[], text: string, chips: ChipFilters, sort: SortKey): Property[] {
  const q = parseQuery(text, placesOf(all));

  const type = chips.type ?? q.type;
  const maxPrice = Math.min(chips.maxPrice ?? Infinity, q.maxPrice ?? Infinity);
  const pets = Boolean(chips.pets || q.pets);

  const filtered = all.filter((p) => {
    if (type && p.type !== type) return false;
    if (maxPrice !== Infinity && p.pricePerNight > maxPrice) return false;
    if (q.guests && p.maxGuests < q.guests) return false;
    if (pets && !p.petsAllowed) return false;
    if (q.amenities.some((a) => !p.amenities.includes(a))) return false;
    if (q.place && !p.city.toLowerCase().includes(q.place) && !p.state.toLowerCase().includes(q.place)) return false;
    return true;
  });

  const scored = filtered.map((p) => ({ p, score: scoreOf(p, q.softTerms) }));

  // Words we can't match to anything ("igloo on the moon") should give no results, but only when the
  // sentence has no hard filters. With "quiet cabin", a cabin that isn't "quiet" still ranks lower, not out.
  const hasHardFilter = Boolean(q.type || q.maxPrice || q.guests || q.pets || q.amenities.length || q.place);
  const kept = q.softTerms.length > 0 && !hasHardFilter ? scored.filter((s) => s.score > 0) : scored;

  kept.sort((a, b) => {
    if (sort === "priceLow") return a.p.pricePerNight - b.p.pricePerNight;
    if (sort === "priceHigh") return b.p.pricePerNight - a.p.pricePerNight;
    if (sort === "rating") return b.p.rating - a.p.rating || b.p.reviewCount - a.p.reviewCount;
    return b.score - a.score || b.p.rating - a.p.rating || b.p.reviewCount - a.p.reviewCount;
  });

  return kept.map((s) => s.p);
}
