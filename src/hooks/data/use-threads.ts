"use client";

import useSWR, { mutate } from "swr";
import { getData } from "@/lib/data/factory";
import type { ThreadScope } from "@/lib/data/contracts";
import { keyMatches, stableStringify } from "./keys";

export function useThreads(scope: ThreadScope | null) {
  const swr = useSWR(
    scope ? ["research", "threads", stableStringify(scope)] : null,
    () => getData().research.listThreads(scope as ThreadScope)
  );
  return { ...swr, threads: swr.data };
}

export function useThread(id: string | null) {
  const swr = useSWR(
    id ? ["research", "thread", id] : null,
    () => getData().research.getThread(id as string)
  );
  return { ...swr, thread: swr.data };
}

function invalidateResearch() {
  return mutate((key) => keyMatches(key, "research"));
}

export async function createThread(scope: ThreadScope) {
  const row = await getData().research.createThread(scope);
  await invalidateResearch();
  return row;
}

/** Streams tokens through onToken; caches revalidate when the reply lands. */
export async function sendMessage(
  threadId: string,
  text: string,
  onToken: (t: string) => void
) {
  const message = await getData().research.sendMessage(threadId, text, onToken);
  await invalidateResearch();
  return message;
}

export async function renameThread(id: string, name: string) {
  /* Optimistic — inline rename shouldn't wait on latency. */
  await mutate(
    ["research", "thread", id],
    async () => {
      await getData().research.rename(id, name);
      return undefined;
    },
    { revalidate: true }
  );
  await invalidateResearch();
}

export async function deleteThread(id: string) {
  await getData().research.delete(id);
  await invalidateResearch();
}
