import type { AmenityKey } from "@/data/properties";

// Plain labels, kept free of UI imports so the search logic can be tested on its own.
export const AMENITY_LABELS: Record<AmenityKey, string> = {
  wifi: "Wifi",
  pool: "Pool",
  ac: "AC",
  generator: "24/7 Power",
  security: "Security",
  parking: "Parking",
  kitchen: "Kitchen",
  gym: "Gym",
  breakfast: "Breakfast",
  oceanView: "Ocean View",
  mountainView: "Mountain View",
  bbq: "BBQ",
  workspace: "Workspace",
  beachAccess: "Beach Access",
};
