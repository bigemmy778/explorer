import type { CancellationPolicy, StayHost } from "../lib/sanity/stay-detail";

// Plain wording helpers for the Stay Details screen. No UI imports, so they are easy to test.

export function refundWindow(days: number): string {
  return days <= 1 ? "24 hours" : `${days} days`;
}

export function cancellationHeadline(policy: CancellationPolicy): { title: string; subtitle: string } {
  if (policy.freeCancellationDays >= 1) {
    return {
      title: "Free cancellation",
      subtitle: `Full refund up to ${refundWindow(policy.freeCancellationDays)} before check-in`,
    };
  }
  return { title: "Cancellation policy", subtitle: policy.description ?? "See the policy for refund details" };
}

export function hostSubtitle(host: StayHost): string {
  if (host.verified) return "Verified host";
  return host.joinedYear ? `Hosting since ${host.joinedYear}` : "Host";
}

export function responseTime(minutes: number): string {
  if (minutes < 60) return `within ${minutes} minutes`;
  const hours = Math.round(minutes / 60);
  return hours === 1 ? "within an hour" : `within ${hours} hours`;
}

// The design shows a total beside the nightly price. There are no dates yet, so the total is for a short
// stay (at least 3 nights, or the stay's own minimum) plus the cleaning fee, and the screen says how many nights.
export const SAMPLE_NIGHTS = 3;

export function sampleTotal(pricePerNight: number, minNights: number, cleaningFee: number | null) {
  const nights = Math.max(SAMPLE_NIGHTS, minNights);
  return { nights, total: pricePerNight * nights + (cleaningFee ?? 0) };
}
