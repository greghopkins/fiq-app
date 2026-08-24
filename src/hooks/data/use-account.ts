"use client";

import useSWR from "swr";
import { getData } from "@/lib/data/factory";

export function useAccountOverview() {
  const swr = useSWR(["account", "overview"], () => getData().account.overview());
  return { ...swr, overview: swr.data };
}
