import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { isValidKey, type DateKey } from "./dates";

// Saved booking requests. There is no booking backend yet, so they live on this phone only (AsyncStorage).
// Everything read back is checked, so a damaged or old entry is skipped instead of crashing the Trips tab.

const KEY = "explorer.trips.v1";

export type Trip = {
  id: string;
  stayId: string;
  title: string;
  city: string;
  state: string;
  image: string;
  checkIn: DateKey;
  checkOut: DateKey;
  nights: number;
  guests: number;
  pricePerNight: number;
  cleaningFee: number;
  total: number;
  cancellation: string | null;
  createdAt: string;
};

function isTrip(v: unknown): v is Trip {
  if (typeof v !== "object" || v === null) return false;
  const t = v as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.stayId === "string" &&
    typeof t.title === "string" &&
    typeof t.city === "string" &&
    typeof t.state === "string" &&
    typeof t.image === "string" &&
    isValidKey(t.checkIn) &&
    isValidKey(t.checkOut) &&
    typeof t.nights === "number" &&
    typeof t.guests === "number" &&
    typeof t.pricePerNight === "number" &&
    typeof t.cleaningFee === "number" &&
    typeof t.total === "number" &&
    (t.cancellation === null || typeof t.cancellation === "string") &&
    typeof t.createdAt === "string"
  );
}

let cache: Trip[] | null = null;
const listeners = new Set<() => void>();

async function load(): Promise<Trip[]> {
  if (cache) return cache;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(parsed) ? parsed.filter(isTrip) : [];
  } catch {
    cache = [];
  }
  return cache;
}

async function persist(next: Trip[]): Promise<boolean> {
  cache = next;
  listeners.forEach((l) => l());
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export const newTripId = () => `trip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export async function addTrip(trip: Trip): Promise<boolean> {
  return persist([trip, ...(await load())]);
}

export async function removeTrip(id: string): Promise<boolean> {
  return persist((await load()).filter((t) => t.id !== id));
}

export function useTrips() {
  const [trips, setTrips] = useState<Trip[]>(cache ?? []);
  const [ready, setReady] = useState(cache !== null);

  useEffect(() => {
    let active = true;
    const sync = () => {
      if (cache && active) setTrips([...cache]);
    };
    listeners.add(sync);
    load().then((list) => {
      if (!active) return;
      setTrips([...list]);
      setReady(true);
    });
    return () => {
      active = false;
      listeners.delete(sync);
    };
  }, []);

  const remove = useCallback((id: string) => removeTrip(id), []);
  return { trips, ready, remove };
}
