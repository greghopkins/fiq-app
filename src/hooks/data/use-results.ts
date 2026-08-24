"use client";

import useSWR, { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import type { ResultsPayload, ResultsQuery } from "@/lib/data/contracts";
import { keyMatches, stableStringify } from "./keys";

export function useResults(searchId: string | null, q: ResultsQuery) {
  const key = searchId
    ? (["results", "list", searchId, stableStringify(q)] as const)
    : null;
  const swr = useSWR(key, () =>
    getData().results.getResults(searchId as string, q)
  );

  /** Optimistic bookmark flip on this payload; related caches revalidate. */
  async function toggleBookmark(ucid: string) {
    if (!key || !swr.data) return;
    const optimistic: ResultsPayload = {
      ...swr.data,
      rows: swr.data.rows.map((r) =>
        r.ucid === ucid ? { ...r, bookmarked: !r.bookmarked } : r
      ),
    };
    await mutate(
      key,
      async () => {
        await getData().results.toggleBookmark(searchId as string, ucid);
        return optimistic;
      },
      { optimisticData: optimistic, rollbackOnError: true, revalidate: false }
    );
    /* Bookmark state also surfaces in the Innovation Library and summaries. */
    await mutate(
      (k) =>
        keyMatches(k, "artifacts") ||
        keyMatches(k, "libraries", "summary") ||
        (keyMatches(k, "results", "list", searchId as string) &&
          stableStringify(k) !== stableStringify(key))
    );
  }

  return { ...swr, payload: swr.data, toggleBookmark };
}

export function useResolveResult(searchId: string | null, patentId: string | null) {
  const swr = useSWR(
    searchId && patentId ? ["results", "resolve", searchId, patentId] : null,
    () => getData().results.resolve(searchId as string, patentId as string)
  );
  return { ...swr, row: swr.data };
}
