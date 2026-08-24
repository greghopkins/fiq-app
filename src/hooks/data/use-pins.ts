"use client";

import { useEffect } from "react";
import useSWR, { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import { PINS_CHANGED_EVENT, type Pins } from "@/lib/data/contracts";

const PINS_KEY = ["prefs", "pins"] as const;

export function usePins() {
  const swr = useSWR(PINS_KEY, () => getData().prefs.getPins());

  /* Cross-component sync — the same event seam the prototypes use. */
  useEffect(() => {
    const onChange = () => void mutate(PINS_KEY);
    window.addEventListener(PINS_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(PINS_CHANGED_EVENT, onChange);
  }, []);

  const pins = swr.data ?? { libs: [], searches: [] };

  async function setPins(next: Pins) {
    await mutate(
      PINS_KEY,
      async () => {
        await getData().prefs.setPins(next);
        return next;
      },
      { optimisticData: next, rollbackOnError: true, revalidate: false }
    );
  }

  function toggle(list: "libs" | "searches", id: string) {
    const current = pins[list];
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    return setPins({ ...pins, [list]: next });
  }

  return {
    ...swr,
    pins,
    setPins,
    toggleLibPin: (id: string) => toggle("libs", id),
    toggleSearchPin: (id: string) => toggle("searches", id),
    isLibPinned: (id: string) => pins.libs.includes(id),
    isSearchPinned: (id: string) => pins.searches.includes(id),
  };
}
