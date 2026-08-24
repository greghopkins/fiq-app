import type {
  Message,
  ResearchApi,
  Thread,
  ThreadRow,
  ThreadScope,
} from "../../contracts";
import { DataError, threadScopeSchema } from "../../contracts";
import type { MockEngine } from "../engine";
import type { MockStore } from "../store";
import { parseOrThrow } from "../validate";

const TOKEN_INTERVAL_MS = 24;

function toRow(t: Thread): ThreadRow {
  return {
    id: t.id,
    libId: t.libId,
    searchId: t.searchId,
    name: t.name,
    messageCount: t.messageCount,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

/** Deterministic reply choice: same question → same canned answer. */
function hashText(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (Math.imul(h, 31) + text.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function createResearchApi(
  engine: MockEngine,
  store: MockStore
): ResearchApi {
  let created = 0;

  function findThread(id: string): Thread {
    const t = store.threads().find((x) => x.id === id);
    if (!t) throw new DataError("notFound", `Thread ${id} not found`);
    return t;
  }

  return {
    async listThreads(scope: ThreadScope) {
      await engine.touch();
      const parsed = parseOrThrow(threadScopeSchema, scope, "thread scope");
      if (engine.scenario === "ungrounded") return [];
      return store
        .threads()
        .filter(
          (t) =>
            t.libId === parsed.libId &&
            (parsed.searchId === undefined || t.searchId === parsed.searchId)
        )
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map(toRow);
    },

    async getThread(id) {
      await engine.touch();
      return structuredClone(findThread(id));
    },

    async createThread(scope) {
      await engine.touch();
      const parsed = parseOrThrow(threadScopeSchema, scope, "thread scope");
      created += 1;
      const now = engine.nowIso();
      const thread: Thread = {
        id: `thr-usr-${engine.nowMs()}-${created}`,
        libId: parsed.libId,
        searchId: parsed.searchId ?? null,
        name: null,
        messageCount: 0,
        createdAt: now,
        updatedAt: now,
        messages: [],
      };
      store.createThread(thread);
      return toRow(thread);
    },

    async sendMessage(threadId, text, onToken) {
      await engine.touch();
      findThread(threadId);

      const userMessage: Message = {
        id: `msg-${engine.nowMs()}-u`,
        role: "user",
        text,
        citations: [],
        createdAt: engine.nowIso(),
      };
      store.appendMessages(threadId, [userMessage]);

      const replies = store.seed.cannedReplies;
      const reply = replies[hashText(text) % replies.length];

      /* Stream word-ish tokens, keeping whitespace attached. */
      const tokens = reply.text.match(/\S+\s*/g) ?? [reply.text];
      const interval = TOKEN_INTERVAL_MS * engine.timeScale;
      for (const token of tokens) {
        if (interval > 0) await new Promise((r) => setTimeout(r, interval));
        onToken(token);
      }

      const assistantMessage: Message = {
        id: `msg-${engine.nowMs()}-a`,
        role: "assistant",
        text: reply.text,
        citations: reply.citations,
        createdAt: engine.nowIso(),
      };
      store.appendMessages(threadId, [assistantMessage]);
      return assistantMessage;
    },

    async rename(id, name) {
      await engine.touch();
      findThread(id);
      store.renameThread(id, name);
    },

    async delete(id) {
      await engine.touch();
      findThread(id);
      store.deleteThread(id);
    },
  };
}
