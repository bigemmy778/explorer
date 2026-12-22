import { useCallback, useEffect, useState } from "react";
import { properties as savedStays, type Property } from "@/data/properties";
import { fetchStays } from "./stays";

// One shared copy for the whole app, so Home and Search never fetch twice and tab switches are instant.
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
  // "loading": first fetch in progress. "ready": live from Sanity.
  // "offline": the fetch failed, so these are the stays saved in the app.
  status: "loading" | "ready" | "offline";
  refreshing: boolean;
  refresh: () => void;
};

export function useStays(): StaysState {
  const [stays, setStays] = useState<Property[]>(cache ?? []);
  const [status, setStatus] = useState<StaysState["status"]>(cache ? "ready" : "loading");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let active = true;
    load()
      .then((live) => {
        if (!active) return;
        setStays(live);
        setStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.warn("[sanity] could not load stays, using the saved ones:", error);
        // Keep anything we already had from an earlier load; otherwise fall back to the bundled list.
        setStays((current) => (current.length ? current : savedStays));
        setStatus((current) => (cache ? current : "offline"));
      });
    return () => {
      active = false;
    };
  }, []);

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

  return { stays, status, refreshing, refresh };
}
