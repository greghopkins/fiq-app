"use client";

import useSWR, { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import type { FileMeta } from "@/lib/data/contracts";
import { keyMatches } from "./keys";

export function useArtifacts(libId: string | null) {
  const swr = useSWR(
    libId ? ["artifacts", "list", libId] : null,
    () => getData().artifacts.list(libId as string)
  );
  return { ...swr, items: swr.data };
}

function invalidateArtifacts() {
  return mutate(
    (key) => keyMatches(key, "artifacts") || keyMatches(key, "libraries")
  );
}

export async function uploadArtifacts(libId: string, files: FileMeta[]) {
  const rows = await getData().artifacts.upload(libId, files);
  await invalidateArtifacts();
  return rows;
}

export async function deleteArtifact(id: string) {
  await getData().artifacts.delete(id);
  await invalidateArtifacts();
}
