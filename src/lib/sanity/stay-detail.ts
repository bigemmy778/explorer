import type { Property } from "@/data/properties";
import { sanityFetch } from "./client";
import { toProperty } from "./stays";

// Everything the Stay Details screen shows: the stay itself plus its host, house rules and cancellation policy.
// Hosts and policies are shared documents in Sanity, so the query follows the references (`->`).
export const STAY_DETAIL_QUERY = `*[_type == "stay" && _id == $id][0]{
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
  minNights,
  cleaningFee,
  bedrooms,
  beds,
  bathrooms,
  "photoUrl": coalesce(photos[defined(url)][0].url, photos[defined(image.asset)][0].image.asset->url),
  "photos": photos[defined(url) || defined(image.asset)]{ alt, "url": coalesce(url, image.asset->url) },
  "host": host->{
    name,
    "photoUrl": coalesce(photoUrl, photo.asset->url),
    verificationStatus,
    joinedYear,
    responseTimeMinutes,
    languages,
    bio
  },
  "houseRules": houseRules->{ checkInFrom, checkOutBy, quietHours, smokingAllowed, partiesAllowed, rules },
  "cancellation": cancellationPolicy->{ name, freeCancellationDays, partialRefundPercent, description }
}`;

export type StayPhoto = { url: string; alt: string };

export type StayHost = {
  name: string;
  photoUrl: string | null;
  verified: boolean;
  joinedYear: number | null;
  responseTimeMinutes: number | null;
  languages: string[];
  bio: string | null;
};

export type HouseRules = {
  checkInFrom: string | null;
  checkOutBy: string | null;
  quietHours: string | null;
  smokingAllowed: boolean;
  partiesAllowed: boolean;
  rules: string[];
};

export type CancellationPolicy = {
  name: string;
  freeCancellationDays: number;
  partialRefundPercent: number;
  description: string | null;
};

export type StayDetail = {
  property: Property;
  photos: StayPhoto[];
  minNights: number;
  cleaningFee: number | null;
  bedrooms: number | null;
  host: StayHost | null;
  houseRules: HouseRules | null;
  cancellation: CancellationPolicy | null;
};

type RawDetail = NonNullable<Parameters<typeof toProperty>[0]> & {
  minNights?: number;
  cleaningFee?: number;
  bedrooms?: number;
  photos?: { alt?: string; url?: string }[];
  host?: {
    name?: string;
    photoUrl?: string | null;
    verificationStatus?: string;
    joinedYear?: number;
    responseTimeMinutes?: number;
    languages?: string[];
    bio?: string;
  } | null;
  houseRules?: {
    checkInFrom?: string;
    checkOutBy?: string;
    quietHours?: string;
    smokingAllowed?: boolean;
    partiesAllowed?: boolean;
    rules?: string[];
  } | null;
  cancellation?: {
    name?: string;
    freeCancellationDays?: number;
    partialRefundPercent?: number;
    description?: string;
  } | null;
};

export function toStayDetail(raw: RawDetail): StayDetail | null {
  const property = toProperty(raw);
  if (!property) return null;

  const photos = (raw.photos ?? [])
    .filter((p): p is { alt?: string; url: string } => Boolean(p.url))
    .map((p) => ({ url: p.url, alt: p.alt ?? property.title }));

  const h = raw.host;
  const r = raw.houseRules;
  const c = raw.cancellation;

  return {
    property,
    photos: photos.length ? photos : property.image ? [{ url: property.image, alt: property.title }] : [],
    minNights: raw.minNights ?? 1,
    cleaningFee: typeof raw.cleaningFee === "number" ? raw.cleaningFee : null,
    bedrooms: typeof raw.bedrooms === "number" ? raw.bedrooms : null,
    host: h?.name
      ? {
          name: h.name,
          photoUrl: h.photoUrl ?? null,
          verified: h.verificationStatus === "verified",
          joinedYear: h.joinedYear ?? null,
          responseTimeMinutes: h.responseTimeMinutes ?? null,
          languages: h.languages ?? [],
          bio: h.bio ?? null,
        }
      : null,
    houseRules: r
      ? {
          checkInFrom: r.checkInFrom ?? null,
          checkOutBy: r.checkOutBy ?? null,
          quietHours: r.quietHours ?? null,
          smokingAllowed: Boolean(r.smokingAllowed),
          partiesAllowed: Boolean(r.partiesAllowed),
          rules: r.rules ?? [],
        }
      : null,
    cancellation: c?.name
      ? {
          name: c.name,
          freeCancellationDays: c.freeCancellationDays ?? 0,
          partialRefundPercent: c.partialRefundPercent ?? 0,
          description: c.description ?? null,
        }
      : null,
  };
}

// `id` is the app's id (the Sanity id without the "stay-" prefix).
export async function fetchStayDetail(id: string): Promise<StayDetail | null> {
  const raw = await sanityFetch<RawDetail | null>(STAY_DETAIL_QUERY, { id: `stay-${id}` });
  return raw ? toStayDetail(raw) : null;
}
