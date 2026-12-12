// Onboarding slides. Photos are hot-linked from Unsplash (free license, credit the photographers
// somewhere in the app, e.g. an About screen). To swap a photo, replace its `photoId`
// (the part of the image URL after images.unsplash.com/).
const unsplash = (photoId: string, width = 1200) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=75`;

export type OnboardingSlide = {
  id: string;
  imageUri: string;
  imageAlt: string;
  place: string; // text in the location pill on the photo
  title: string;
  body: string;
  credit: string;
  sourcePage: string; // Unsplash page for the photo, to preview or check the credit
};

export const slides: OnboardingSlide[] = [
  {
    id: "stay",
    imageUri: unsplash("photo-1466940219795-c670f475e59f"),
    imageAlt: "A mountain hut in front of the Tatra mountains at golden hour",
    place: "High Tatras, Slovakia",
    title: "Find a stay that fits your story",
    body: "From mountain cabins to oceanfront villas, Explorer helps you find unforgettable stays for every kind of trip.",
    credit: "Štefan Štefančík on Unsplash",
    sourcePage: "https://unsplash.com/photos/black-building-in-front-of-mountain-during-golden-hour-pmH_Y4Qetrk",
  },
  {
    id: "search",
    imageUri: unsplash("photo-1786815151687-650e337e5850"),
    imageAlt: "A wooden A-frame cabin in a sunlit forest with tall pine trees",
    place: "Forest cabins",
    title: "Search the way you think, we'll find it",
    body: "Say what you are after, like quiet, cozy or close to the water, and see places that match.",
    credit: "Kristaps Ungurs on Unsplash",
    sourcePage: "https://unsplash.com/photos/wooden-a-frame-structure-in-forest-dpb5ps_qTUU",
  },
  {
    id: "plan",
    imageUri: unsplash("photo-1571984405176-5958bd9ac31d"),
    imageAlt: "Coconut palms and a swimming pool facing the ocean at sunset",
    place: "Bali, Indonesia",
    title: "Answers straight from the source",
    body: "Ask about check-in, pets or cancelations and see the exact policy text, never guess ",
    credit: "Ern Gan on Unsplash",
    sourcePage: "https://unsplash.com/photos/coconut-palms-and-swimming-pool-facing-ocean-bUvmhwQ-gsw",
  },
];