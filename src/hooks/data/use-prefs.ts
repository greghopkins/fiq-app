"use client";

import useSWR, { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import type { Prefs } from "@/lib/data/contracts";

const PREFS_KEY = ["prefs", "prefs"] as const;

export function usePrefs() {
  const swr = useSWR(PREFS_KEY, () => getData().prefs.getPrefs());

  async function setPrefs(patch: Partial<Prefs>) {
    const optimistic = { ...(swr.data ?? { pinnedOnly: true, railCollapsed: false }), ...patch };
    await mutate(
      PREFS_KEY,
      async () => {
        await getData().prefs.setPrefs(patch);
        return optimistic;
      },
      { optimisticData: optimistic, rollbackOnError: true, revalidate: false }
    );
  }

  return { ...swr, prefs: swr.data, setPrefs };
}
