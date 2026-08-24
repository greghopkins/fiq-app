"use client";

import useSWR, { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import type { LibraryInput } from "@/lib/data/contracts";
import { keyMatches, stableStringify } from "./keys";

export function useLibraries(q?: { query?: string; includeArchived?: boolean }) {
  const swr = useSWR(["libraries", "list", stableStringify(q ?? {})], () =>
    getData().libraries.list(q)
  );
  return { ...swr, libraries: swr.data };
}

export function useLibrarySummary(libId: string | null) {
  const swr = useSWR(
    libId ? ["libraries", "summary", libId] : null,
    () => getData().libraries.summary(libId as string)
  );
  return { ...swr, summary: swr.data };
}

function invalidateLibraries() {
  return mutate((key) => keyMatches(key, "libraries"));
}

export async function createLibrary(input: LibraryInput) {
  const row = await getData().libraries.create(input);
  await invalidateLibraries();
  return row;
}

export async function updateLibrary(id: string, patch: Partial<LibraryInput>) {
  const row = await getData().libraries.update(id, patch);
  await invalidateLibraries();
  return row;
}

export async function setDefaultLibrary(id: string) {
  await getData().libraries.setDefault(id);
  await invalidateLibraries();
}

export async function archiveLibrary(id: string, on: boolean) {
  await getData().libraries.archive(id, on);
  await invalidateLibraries();
}

export async function deleteLibrary(id: string) {
  await getData().libraries.delete(id);
  await invalidateLibraries();
}
