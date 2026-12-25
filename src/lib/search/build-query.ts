import type { StayType } from "@/data/properties";
import type { SanityParams } from "@/lib/sanity/client";
import { STAY_FIELDS } from "@/lib/sanity/stays";
import type { ChipFilters } from "./search";
import type { ParsedQuery } from "./parse";

// Step 3 of the search plan: exact facts become the WHERE clause, the leftover words become
// semantic ranking. Every value is passed as a parameter, never pasted into the query text,
// so nothing a guest types can change what the query does.

export const MAX_RESULTS = 50;

export type SearchQuery = { query: string; params: SanityParams };

export function buildSearchQuery(parsed: ParsedQuery, chips: ChipFilters): SearchQuery {
  const type: StayType | null = chips.type ?? parsed.type ?? null;
  const maxPrice = Math.min(chips.maxPrice ?? Infinity, parsed.maxPrice ?? Infinity);
  const rankingText = parsed.softTerms.join(" ");

  const params: SanityParams = {
    type,
    maxPrice: maxPrice === Infinity ? null : maxPrice,
    guests: parsed.guests ?? null,
    pets: Boolean(chips.pets || parsed.pets),
    quiet: Boolean(chips.quiet),
    amenities: parsed.amenities,
    place: parsed.place ?? null,
  };

  const where = `_type == "stay"
    && (!defined($type) || type == $type)
    && (!defined($maxPrice) || pricePerNight <= $maxPrice)
    && (!defined($guests) || maxGuests >= $guests)
    && ($pets != true || petsAllowed == true)
    && ($quiet != true || "quiet" in vibes)
    && (count($amenities) == 0 || count(amenities[@ in $amenities]) == count($amenities))
    && (!defined($place) || city match $place || state match $place)`;

  let ranking: string;
  if (rankingText) {
    params.text = rankingText;
    ranking = `| score(text::semanticSimilarity($text)) | order(_score desc, rating desc, reviewCount desc)`;
  } else {
    ranking = `| order(rating desc, reviewCount desc)`;
  }

  return { query: `*[${where}] ${ranking}[0...${MAX_RESULTS}]${STAY_FIELDS}`, params };
}
