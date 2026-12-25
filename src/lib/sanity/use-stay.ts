import { useCallback, useEffect, useState } from "react";
import { fetchStayDetail, type StayDetail } from "./stay-detail";

// Details are cached per stay for the life of the app, so reopening a stay is instant.
const cache = new Map<string, StayDetail>();

export type StayDetailState = {
  detail: StayDetail | null;
  // "notFound": Sanity answered, but there is no stay with that id (a stale link, say).
  status: "loading" | "ready" | "error" | "notFound";
  retry: () => void;
};

export function useStay(id: string): StayDetailState {
  const [detail, setDetail] = useState<StayDetail | null>(cache.get(id) ?? null);
  const [status, setStatus] = useState<StayDetailState["status"]>(cache.has(id) ? "ready" : "loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const cached = cache.get(id);
    if (cached) {
      setDetail(cached);
      setStatus("ready");
      return;
    }
    let active = true;
    setStatus("loading");
    fetchStayDetail(id)
      .then((result) => {
        if (!active) return;
        if (!result) {
          setStatus("notFound");
          return;
        }
        cache.set(id, result);
        setDetail(result);
        setStatus("ready");
      })
      .catch((error) => {
        if (!active) return;
        console.warn("[sanity] could not load stay:", error);
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { detail, status, retry };
}
