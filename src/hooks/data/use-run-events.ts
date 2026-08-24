"use client";

import { useEffect, useState } from "react";
import { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import type { RunEvent } from "@/lib/data/contracts";
import { keyMatches } from "./keys";

/**
 * Run progress lives OUTSIDE SWR (push, not poll — DATA-LAYER §Hooks).
 * Events accumulate per search id; completion revalidates that search's
 * results and the library summaries so counts move without a reload.
 */
export function useRunEvents(searchId: string | null, enabled = true) {
  const [eventsBySearch, setEventsBySearch] = useState<
    Record<string, RunEvent[]>
  >({});

  useEffect(() => {
    if (!searchId || !enabled) return;
    const unsubscribe = getData().runs.subscribeRun(searchId, (e) => {
      setEventsBySearch((prev) => ({
        ...prev,
        [searchId]: [...(prev[searchId] ?? []), e],
      }));
      if (e.kind === "complete") {
        void mutate(
          (k) =>
            keyMatches(k, "results", "list", searchId) ||
            keyMatches(k, "searches") ||
            keyMatches(k, "libraries", "summary")
        );
      }
    });
    return unsubscribe;
  }, [searchId, enabled]);

  const events = (searchId ? eventsBySearch[searchId] : undefined) ?? [];
  const latest = events.length > 0 ? events[events.length - 1] : null;
  return {
    events,
    latest,
    running: latest !== null && latest.kind === "progress",
    complete: latest?.kind === "complete",
    failed: latest?.kind === "failed",
  };
}
