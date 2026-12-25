import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Property } from "@/data/properties";
import { sanityFetch } from "@/lib/sanity/client";
import { toProperty } from "@/lib/sanity/stays";
import { buildSearchQuery } from "./build-query";
import { parseQuery } from "./parse";
import { isUnderstood, placesOf, type ChipFilters } from "./search";

// Runs the search plan: parse the sentence in code, build the GROQ query, ask Sanity, hand back the ranked stays.
// "searching": a request is out (the previous results stay on screen meanwhile). "ready": results are in.
// "error": Sanity could not be reached, and `retry` runs the same search again.

const TYPING_PAUSE_MS = 300;

export type Settled = { text: string; chips: ChipFilters };

export type SearchState = {
  results: Property[];
  status: "searching" | "ready" | "error";
  // The words and chips the current `results` belong to. Use these for analytics, not the live text box.
  settled: Settled | null;
  retry: () => void;
};

export function useSearch(all: Property[], text: string, chips: ChipFilters): SearchState {
  const [results, setResults] = useState<Property[]>([]);
  const [status, setStatus] = useState<SearchState["status"]>("searching");
  const [settled, setSettled] = useState<Settled | null>(null);
  const [attempt, setAttempt] = useState(0);
  const latest = useRef(0);

  const { type, maxPrice, pets, quiet } = chips;
  const places = useMemo(() => placesOf(all), [all]);
  const trimmed = text.trim();

  useEffect(() => {
    const id = ++latest.current;
    const filters: ChipFilters = { type, maxPrice, pets, quiet };
    const parsed = parseQuery(trimmed, places);
    setStatus("searching");

    // Nothing understood: show the empty state without a network round trip.
    if (!isUnderstood(all, parsed)) {
      setResults([]);
      setSettled({ text: trimmed, chips: filters });
      setStatus("ready");
      return;
    }

    const { query, params } = buildSearchQuery(parsed, filters);
    const timer = setTimeout(() => {
        // useCdn: false, because semantic ranking is not available from the cached CDN.
        sanityFetch<Parameters<typeof toProperty>[0][]>(query, params, { useCdn: false })
          .then((raw) => {
            if (id !== latest.current) return;
            setResults(raw.map(toProperty).filter((p): p is Property => p !== null));
            setSettled({ text: trimmed, chips: filters });
            setStatus("ready");
          })
          .catch((error) => {
            if (id !== latest.current) return;
            console.warn("[search] query failed:", error);
            setStatus("error");
          });
    }, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [all, places, trimmed, type, maxPrice, pets, quiet, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { results, status, settled, retry };
}
