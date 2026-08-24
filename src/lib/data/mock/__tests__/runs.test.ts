import { describe, expect, it } from "vitest";
import type { RunEvent, RunStage } from "../../contracts";
import { testSources } from "./fixture";

function collectRun(api: ReturnType<typeof testSources>["api"], searchId: string) {
  return new Promise<RunEvent[]>((resolve) => {
    const events: RunEvent[] = [];
    api.runs.subscribeRun(searchId, (e) => {
      events.push(e);
      if (e.kind === "complete" || e.kind === "failed") resolve(events);
    });
  });
}

describe("RunsApi.subscribeRun", () => {
  it("emits staged progress in order and completes with the result count", async () => {
    const sources = testSources(); /* timeScale 0 → immediate timers */
    const events = await collectRun(sources.api, "s-1");

    const stages = events
      .filter((e): e is Extract<RunEvent, { kind: "progress" }> => e.kind === "progress")
      .map((e) => e.stage);
    const order: RunStage[] = ["parse", "embed", "scan", "score", "group"];
    /* stages appear in choreography order */
    const firstIndex = order.map((s) => stages.indexOf(s));
    expect([...firstIndex]).toEqual([...firstIndex].sort((a, b) => a - b));
    expect(new Set(stages)).toEqual(new Set(order));

    const last = events[events.length - 1];
    expect(last).toMatchObject({ kind: "complete", resultCount: 3 });

    /* pct is monotonic and ends at 100 before completion */
    const pcts = events
      .filter((e): e is Extract<RunEvent, { kind: "progress" }> => e.kind === "progress")
      .map((e) => e.pct);
    expect([...pcts]).toEqual([...pcts].sort((a, b) => a - b));
    expect(pcts[pcts.length - 1]).toBe(100);
  });

  it("marks the search ready when the run completes", async () => {
    const sources = testSources({ engine: { scenario: "running" } });
    const before = await sources.api.results.getResults("s-1", {
      keyword: "",
      filters: {
        assignees: [],
        jurisdictions: [],
        years: [],
        groupIds: [],
        ipc: [],
        bookmarkedOnly: false,
      },
      sort: null,
      page: { index: 0, size: 50 },
    });
    expect(before.rows).toEqual([]);

    await collectRun(sources.api, "s-1");

    const after = await sources.api.results.getResults("s-1", {
      keyword: "",
      filters: {
        assignees: [],
        jurisdictions: [],
        years: [],
        groupIds: [],
        ipc: [],
        bookmarkedOnly: false,
      },
      sort: null,
      page: { index: 0, size: 50 },
    });
    expect(after.rows).toHaveLength(3);
    const searches = await sources.api.searches.listByLibrary("lib-a");
    expect(searches.find((s) => s.id === "s-1")?.status).toBe("ready");
  });

  it("stops emitting after unsubscribe", async () => {
    const sources = testSources();
    const events: RunEvent[] = [];
    const unsubscribe = sources.api.runs.subscribeRun("s-1", (e) => events.push(e));
    unsubscribe();
    await new Promise((r) => setTimeout(r, 20));
    expect(events).toEqual([]);
  });
});

describe("RunsApi.subscribeArtifactProcessing", () => {
  it("walks queued uploads through processing to processed", async () => {
    const sources = testSources();
    await sources.api.artifacts.upload("lib-a", [
      { name: "notes.docx", type: "application/docx", size: 100 },
    ]);

    const statuses = await new Promise<string[]>((resolve) => {
      const seen: string[] = [];
      sources.api.runs.subscribeArtifactProcessing("lib-a", (e) => {
        seen.push(e.status);
        if (e.status === "processed") resolve(seen);
      });
    });
    expect(statuses).toEqual(["processing", "processed"]);

    const items = await sources.api.artifacts.list("lib-a");
    const uploaded = items.find(
      (a) => a.kind === "artifact" && a.name === "notes.docx"
    );
    expect(uploaded && uploaded.kind === "artifact" && uploaded.processingStatus).toBe(
      "processed"
    );
  });
});
