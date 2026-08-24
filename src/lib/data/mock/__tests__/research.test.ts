import { describe, expect, it } from "vitest";
import { memoryStore } from "../engine";
import { testSources } from "./fixture";

describe("ResearchApi", () => {
  it("lists threads scoped to library and search", async () => {
    const { api } = testSources();
    expect(await api.research.listThreads({ libId: "lib-a" })).toHaveLength(1);
    expect(
      await api.research.listThreads({ libId: "lib-a", searchId: "s-2" })
    ).toHaveLength(0);
  });

  it("returns nothing under scenario=ungrounded", async () => {
    const { api } = testSources({ engine: { scenario: "ungrounded" } });
    expect(await api.research.listThreads({ libId: "lib-a" })).toEqual([]);
  });

  it("streams a deterministic reply and persists both messages", async () => {
    const storage = memoryStore();
    const first = testSources({ storage });
    const thread = await first.api.research.createThread({ libId: "lib-a" });

    const tokens: string[] = [];
    const reply = await first.api.research.sendMessage(
      thread.id,
      "Who leads?",
      (t) => tokens.push(t)
    );
    expect(tokens.join("")).toBe(reply.text);

    const replayed = await first.api.research.sendMessage(
      thread.id,
      "Who leads?",
      () => {}
    );
    expect(replayed.text).toBe(reply.text); /* same question, same answer */

    /* fresh engine + same storage = reload; messages survived */
    const second = testSources({ storage });
    const reloaded = await second.api.research.getThread(thread.id);
    expect(reloaded.messages).toHaveLength(4);
    expect(reloaded.messageCount).toBe(4);
  });

  it("renames and deletes threads over the seed", async () => {
    const { api } = testSources();
    await api.research.rename("t-1", "Renamed");
    expect((await api.research.getThread("t-1")).name).toBe("Renamed");

    await api.research.delete("t-1");
    await expect(api.research.getThread("t-1")).rejects.toMatchObject({
      kind: "notFound",
    });
  });
});
