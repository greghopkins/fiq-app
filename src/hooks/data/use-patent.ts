"use client";

import useSWR from "swr";
import { getData } from "@/lib/data/factory";
import type { PatentSectionName } from "@/lib/data/contracts";

/** Eager overview (API-CHANGES #6). */
export function usePatentOverview(ucid: string | null) {
  const swr = useSWR(
    ucid ? ["patent", "overview", ucid] : null,
    () => getData().results.getPatentOverview(ucid as string)
  );
  return { ...swr, overview: swr.data };
}

/** Lazy per-tab section loads (claims / description / family / citations). */
export function usePatentSection(
  ucid: string | null,
  section: PatentSectionName | null
) {
  const swr = useSWR(
    ucid && section ? ["patent", "section", ucid, section] : null,
    () =>
      getData().results.getPatentSection(
        ucid as string,
        section as PatentSectionName
      )
  );
  return { ...swr, section: swr.data };
}
