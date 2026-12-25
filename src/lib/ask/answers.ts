import type { StayDetail } from "@/lib/sanity/stay-detail";
import { AMENITY_LABELS } from "@/lib/search/amenities";
import { formatNaira } from "@/lib/format";
import { refundWindow, responseTime, sampleTotal } from "@/lib/stay-text";

// Sample answers for the "Ask about this stay" chat. There is no backend yet: each answer is built on the phone
// from the stay's own Sanity data (house rules, cancellation policy, host, amenities), so it is never invented.
// No UI imports, so it can be tested on its own.

export type TopicId = "checkin" | "pets" | "cancellation" | "rules" | "amenities" | "host" | "price" | "guests";

export type Topic = { id: TopicId; label: string; question: string };

// Order here is the order of the chips.
export const TOPICS: Topic[] = [
  { id: "checkin", label: "Check-in", question: "What time is check-in and check-out?" },
  { id: "pets", label: "Pets", question: "Are pets allowed?" },
  { id: "cancellation", label: "Cancellation", question: "What is the cancellation policy?" },
  { id: "rules", label: "House rules", question: "What are the house rules?" },
  { id: "amenities", label: "Amenities", question: "What amenities are included?" },
  { id: "price", label: "Price & fees", question: "What does a stay cost?" },
  { id: "guests", label: "Guests", question: "How many guests can stay?" },
  { id: "host", label: "Host", question: "Who is the host?" },
];

export type AnswerFact = { label: string; value: string };

// One answer card. `topic` is the card's title, `source` is the label that says where the answer came from.
export type AnswerCard = {
  topic: string;
  topicId: TopicId | "unknown";
  headline: string;
  facts: AnswerFact[];
  source: string;
};

const SOURCE = {
  rules: "Source: House rules",
  policy: "Source: Cancellation policy",
  host: "Source: Host profile",
  listing: "Source: Listing details",
} as const;

// Words that point at a topic. Checked in order, first match wins.
const KEYWORDS: [TopicId, RegExp][] = [
  ["pets", /\b(pet|pets|dog|dogs|cat|cats|puppy|animal)\b/i],
  ["cancellation", /(cancel|refund|money back|change my dates)/i],
  ["checkin", /(check.?in|check.?out|arrive|arrival|leave|what time|late|early)/i],
  ["rules", /(rule|party|parties|smok|quiet|noise|loud|music|event)/i],
  ["amenities", /(amenit|wifi|wi-fi|internet|pool|parking|kitchen|generator|power|light|ac\b|air con|gym|breakfast|bbq|security|workspace)/i],
  ["price", /(price|cost|fee|cleaning|total|how much|pay|naira|₦)/i],
  ["guests", /(guest|people|bed|room|sleep|bath|group|family|capacity)/i],
  ["host", /(host|owner|who|landlord|contact|reply|respond)/i],
];

export function matchTopic(text: string): TopicId | null {
  for (const [id, pattern] of KEYWORDS) if (pattern.test(text)) return id;
  return null;
}

const yesNo = (value: boolean) => (value ? "Allowed" : "Not allowed");

function checkin(detail: StayDetail): AnswerCard {
  const r = detail.houseRules;
  if (!r || (!r.checkInFrom && !r.checkOutBy)) return notListed("Check-in", SOURCE.rules);
  const facts: AnswerFact[] = [];
  if (r.checkInFrom) facts.push({ label: "Check-in from", value: r.checkInFrom });
  if (r.checkOutBy) facts.push({ label: "Check-out by", value: r.checkOutBy });
  if (detail.minNights > 1) facts.push({ label: "Minimum stay", value: `${detail.minNights} nights` });
  return {
    topic: "Check-in",
    topicId: "checkin",
    headline: r.checkInFrom ? `Check in from ${r.checkInFrom}` : `Check out by ${r.checkOutBy}`,
    facts,
    source: SOURCE.rules,
  };
}

function pets(detail: StayDetail): AnswerCard {
  const allowed = detail.property.petsAllowed;
  return {
    topic: "Pets",
    topicId: "pets",
    headline: allowed ? "Yes, pets are welcome" : "Sorry, no pets at this stay",
    facts: [{ label: "Pets", value: yesNo(allowed) }],
    source: SOURCE.listing,
  };
}

function cancellation(detail: StayDetail): AnswerCard {
  const c = detail.cancellation;
  if (!c) return notListed("Cancellation", SOURCE.policy);
  const facts: AnswerFact[] = [{ label: "Policy", value: c.name }];
  if (c.freeCancellationDays >= 1) {
    facts.push({ label: "Full refund", value: `Up to ${refundWindow(c.freeCancellationDays)} before check-in` });
  }
  if (c.partialRefundPercent > 0) {
    facts.push({ label: "After that", value: `${c.partialRefundPercent}% refund` });
  }
  return {
    topic: "Cancellation",
    topicId: "cancellation",
    headline:
      c.freeCancellationDays >= 1
        ? `Free cancellation up to ${refundWindow(c.freeCancellationDays)} before check-in`
        : "No free cancellation at this stay",
    facts,
    source: SOURCE.policy,
  };
}

function rules(detail: StayDetail): AnswerCard {
  const r = detail.houseRules;
  if (!r) return notListed("House rules", SOURCE.rules);
  const facts: AnswerFact[] = [
    { label: "Parties", value: yesNo(r.partiesAllowed) },
    { label: "Smoking", value: yesNo(r.smokingAllowed) },
  ];
  if (r.quietHours) facts.push({ label: "Quiet hours", value: r.quietHours });
  return {
    topic: "House rules",
    topicId: "rules",
    headline: r.partiesAllowed ? "Small gatherings are fine, keep it respectful" : "No parties, please",
    facts,
    source: SOURCE.rules,
  };
}

function amenities(detail: StayDetail): AnswerCard {
  const list = detail.property.amenities.map((a) => AMENITY_LABELS[a]).filter(Boolean);
  if (list.length === 0) return notListed("Amenities", SOURCE.listing);
  return {
    topic: "Amenities",
    topicId: "amenities",
    headline: `${list.length} amenities included`,
    facts: [{ label: "Includes", value: list.join(", ") }],
    source: SOURCE.listing,
  };
}

function price(detail: StayDetail): AnswerCard {
  const p = detail.property;
  const { nights, total } = sampleTotal(p.pricePerNight, detail.minNights, detail.cleaningFee);
  const facts: AnswerFact[] = [{ label: "Per night", value: formatNaira(p.pricePerNight) }];
  if (detail.cleaningFee) facts.push({ label: "Cleaning fee", value: `${formatNaira(detail.cleaningFee)} once` });
  facts.push({ label: `Sample ${nights} nights`, value: formatNaira(total) });
  return {
    topic: "Price & fees",
    topicId: "price",
    headline: `${formatNaira(p.pricePerNight)} a night`,
    facts,
    source: SOURCE.listing,
  };
}

function guests(detail: StayDetail): AnswerCard {
  const p = detail.property;
  const facts: AnswerFact[] = [{ label: "Guests", value: `Up to ${p.maxGuests}` }];
  if (detail.bedrooms) facts.push({ label: "Bedrooms", value: String(detail.bedrooms) });
  if (detail.minNights > 1) facts.push({ label: "Minimum stay", value: `${detail.minNights} nights` });
  return {
    topic: "Guests",
    topicId: "guests",
    headline: `Sleeps up to ${p.maxGuests} guests`,
    facts,
    source: SOURCE.listing,
  };
}

function host(detail: StayDetail): AnswerCard {
  const h = detail.host;
  if (!h) return notListed("Host", SOURCE.host);
  const facts: AnswerFact[] = [];
  facts.push({ label: "Status", value: h.verified ? "Verified host" : h.joinedYear ? `Hosting since ${h.joinedYear}` : "Host" });
  if (h.responseTimeMinutes) facts.push({ label: "Replies", value: responseTime(h.responseTimeMinutes) });
  if (h.languages.length) facts.push({ label: "Speaks", value: h.languages.join(", ") });
  return {
    topic: "Host",
    topicId: "host",
    headline: `Hosted by ${h.name}`,
    facts,
    source: SOURCE.host,
  };
}

// Used when the listing has no data for a topic.
function notListed(topic: string, source: string): AnswerCard {
  return {
    topic,
    topicId: "unknown",
    headline: "The host hasn't added this yet",
    facts: [],
    source,
  };
}

// Used when the question doesn't match any topic.
export function unknownAnswer(): AnswerCard {
  return {
    topic: "Not sure yet",
    topicId: "unknown",
    headline: "I can answer about the topics below",
    facts: [{ label: "Try", value: "Check-in, pets, cancellation, house rules, amenities, price, guests or the host" }],
    source: "Source: Not found in this listing",
  };
}

const BUILDERS: Record<TopicId, (detail: StayDetail) => AnswerCard> = {
  checkin,
  pets,
  cancellation,
  rules,
  amenities,
  price,
  guests,
  host,
};

export function answerFor(topic: TopicId, detail: StayDetail): AnswerCard {
  return BUILDERS[topic](detail);
}
