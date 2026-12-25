import type { AmenityKey, Property, StayType } from "@/data/properties";
import { sanityFetch } from "./client";

// Everything Home and Search need for a stay. Detail-only fields (host, reviews, policies,
// blocked dates) are left out on purpose; the Stay Details screen will fetch those itself.
export const STAY_FIELDS = `{
  _id,
  title,
  type,
  city,
  state,
  pricePerNight,
  rating,
  reviewCount,
  maxGuests,
  petsAllowed,
  amenities,
  vibes,
  summary,
  description,
  featured,
  "photoUrl": coalesce(photos[defined(url)][0].url, photos[defined(image.asset)][0].image.asset->url)
}`;

export const STAYS_QUERY = `*[_type == "stay"]${STAY_FIELDS}`;

type RawStay = {
  _id: string;
  title?: string;
  type?: string;
  city?: string;
  state?: string;
  pricePerNight?: number;
  rating?: number;
  reviewCount?: number;
  maxGuests?: number;
  petsAllowed?: boolean;
  amenities?: string[];
  vibes?: string[];
  summary?: string;
  description?: string;
  featured?: boolean;
  photoUrl?: string | null;
};

const TYPES: StayType[] = ["cabin", "beach", "city", "villa"];
const AMENITIES: AmenityKey[] = [
  "wifi", "pool", "ac", "generator", "security", "parking", "kitchen",
  "gym", "breakfast", "oceanView", "mountainView", "bbq", "workspace", "beachAccess",
];

// Turns one Sanity document into the Property shape the screens already use.
// Returns null for a document that is missing something a card cannot do without.
export function toProperty(raw: RawStay): Property | null {
  const type = TYPES.find((t) => t === raw.type);
  if (!type || !raw.title || !raw.city || typeof raw.pricePerNight !== "number") return null;

  return {
    id: raw._id.replace(/^stay-/, ""),
    title: raw.title.trim(),
    type,
    city: raw.city.trim(),
    state: (raw.state ?? "").trim(),
    pricePerNight: raw.pricePerNight,
    rating: raw.rating ?? 0,
    reviewCount: raw.reviewCount ?? 0,
    maxGuests: raw.maxGuests ?? 1,
    petsAllowed: Boolean(raw.petsAllowed),
    // Drop any amenity key this app version doesn't know, so a new one in Sanity can't break an icon lookup.
    amenities: (raw.amenities ?? []).filter((a): a is AmenityKey => AMENITIES.includes(a as AmenityKey)),
    vibes: raw.vibes ?? [],
    // Not shown on cards; search uses it as low-weight text to match against.
    description: [raw.summary, raw.description].filter(Boolean).join(" "),
    image: raw.photoUrl ?? "",
    featured: Boolean(raw.featured),
  };
}

export async function fetchStays(): Promise<Property[]> {
  const raw = await sanityFetch<RawStay[]>(STAYS_QUERY);
  return raw.map(toProperty).filter((p): p is Property => p !== null);
}
