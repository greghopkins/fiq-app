"use client";

import useSWR, { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import type { SearchInput } from "@/lib/data/contracts";
import { keyMatches } from "./keys";

export function useSearches(libId: string | null) {
  const swr = useSWR(
    libId ? ["searches", "byLibrary", libId] : null,
    () => getData().searches.listByLibrary(libId as string)
  );
  return { ...swr, searches: swr.data };
}

function invalidateSearchScopes() {
  return mutate(
    (key) => keyMatches(key, "searches") || keyMatches(key, "libraries")
  );
}

export async function createSearch(input: SearchInput) {
  const row = await getData().searches.create(input);
  await invalidateSearchScopes();
  return row;
}

export async function refreshSearch(id: string) {
  const handle = await getData().searches.refresh(id);
  await invalidateSearchScopes();
  return handle;
}

export async function archiveSearch(id: string, on: boolean) {
  await getData().searches.archive(id, on);
  await invalidateSearchScopes();
}

export async function deleteSearch(id: string) {
  await getData().searches.delete(id);
  await invalidateSearchScopes();
}
