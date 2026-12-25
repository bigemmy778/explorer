import { useCallback, useEffect, useState } from "react";
import type { Property } from "@/data/properties";
import { fetchStays } from "./stays";

// One shared copy for the whole app, so Home and Search never fetch twice and tab switches are instant.
// Sanity is the only source: when it can't be reached the screens show an error with a retry, not old data.
let cache: Property[] | null = null;
let inFlight: Promise<Property[]> | null = null;

function load(force = false): Promise<Property[]> {
  if (cache && !force) return Promise.resolve(cache);
  inFlight ??= fetchStays()
    .then((stays) => {
      if (stays.length === 0) throw new Error("Sanity returned no stays");
      cache = stays;
      return stays;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

export type StaysState = {
  stays: Property[];
  // "loading": first fetch in progress. "ready": live from Sanity. "error": the fetch failed and there is nothing to show.
  status: "loading" | "ready" | "error";
  refreshing: boolean;
  refresh: () => void;
  retry: () => void;
};

export function useStays(): StaysState {
  const [stays, setStays] = useState<Property[]>(cache ?? []);
  const [status, setStatus] = useState<StaysState["status"]>(cache ? "ready" : "loading");
  const [refreshing, setRefreshing] = useState(false);

  const start = useCallback(() => {
    let active = true;
    setStatus((s) => (s === "ready" ? s : "loading"));
    load()
      .then((live) => {
        if (!active) return;
        setStays(live);
        setStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.warn("[sanity] could not load stays:", error);
        setStatus((s) => (s === "ready" ? s : "error"));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => start(), [start]);

  // Pull-to-refresh. If it fails, keep showing what we already have.
  const refresh = useCallback(() => {
    setRefreshing(true);
    load(true)
      .then((live) => {
        setStays(live);
        setStatus("ready");
      })
      .catch((error) => console.warn("[sanity] refresh failed:", error))
      .finally(() => setRefreshing(false));
  }, []);

  // The "Try again" button on the error state.
  const retry = useCallback(() => {
    start();
  }, [start]);

  return { stays, status, refreshing, refresh, retry };
}
