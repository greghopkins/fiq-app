import { describe, expect, it } from "vitest";
import { resultsQuerySchema } from "../../contracts";
import { memoryStore } from "../engine";
import { testSources } from "./fixture";

const q = resultsQuerySchema.parse({});

describe("ResultsApi.getResults", () => {
  it("returns ranked rows with aggregates and clustering", async () => {
    const { api } = testSources();
    const payload = await api.results.getResults("s-1", q);
    expect(payload.rows.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(payload.total).toBe(3);
    expect(payload.aggregates.assignees[0].name).toBe("Acme Marine");
    expect(payload.clustering.status).toBe("complete");
    expect(payload.clustering.groups).toHaveLength(2);
  });

  it("filters narrow rows and recompute aggregates", async () => {
    const { api } = testSources();
    const payload = await api.results.getResults(
      "s-1",
      resultsQuerySchema.parse({ filters: { assignees: ["Acme Marine"] } })
    );
    expect(payload.total).toBe(2);
    expect(payload.aggregates.jurisdictions.map((j) => j.code).sort()).toEqual([
      "US",
      "WO",
    ]);
  });

  it("404s for unknown searches", async () => {
    const { api } = testSources();
    await expect(api.results.getResults("nope", q)).rejects.toMatchObject({
      kind: "notFound",
    });
  });

  it("holds results captive while scenario=running", async () => {
    const { api } = testSources({ engine: { scenario: "running" } });
    const payload = await api.results.getResults("s-1", q);
    expect(payload.rows).toEqual([]);
    expect(payload.clustering.status).toBe("running");
  });
});

describe("bookmarks", () => {
  it("toggles, reflects in rows and Innovation Library, persists across engines", async () => {
    const storage = memoryStore();
    const first = testSources({ storage });
    await first.api.results.toggleBookmark("s-1", "US-22222222-A1");

    const rows = (await first.api.results.getResults("s-1", q)).rows;
    expect(rows.find((r) => r.ucid === "US-22222222-A1")?.bookmarked).toBe(true);

    const artifacts = await first.api.artifacts.list("lib-a");
    expect(
      artifacts.filter((a) => a.kind === "bookmark").map((a) => a.ucid).sort()
    ).toEqual(["US-11111111-B2", "US-22222222-A1"]);

    /* same storage, fresh engine + store = a reload */
    const second = testSources({ storage });
    const reloaded = (await second.api.results.getResults("s-1", q)).rows;
    expect(reloaded.find((r) => r.ucid === "US-22222222-A1")?.bookmarked).toBe(true);

    /* un-bookmarking a seeded bookmark removes its Innovation Library row */
    await second.api.results.toggleBookmark("s-1", "US-11111111-B2");
    const after = await second.api.artifacts.list("lib-a");
    expect(after.filter((a) => a.kind === "bookmark").map((a) => a.ucid)).toEqual([
      "US-22222222-A1",
    ]);
  });
});

describe("resolve", () => {
  it("matches ids loosely", async () => {
    const { api } = testSources();
    const row = await api.results.resolve("s-1", "us11111111b2");
    expect(row.ucid).toBe("US-11111111-B2");
    await expect(api.results.resolve("s-1", "US-999-A")).rejects.toMatchObject({
      kind: "notFound",
    });
  });
});

describe("patent sections", () => {
  it("prefers explicit seed sections and synthesizes the rest", async () => {
    const { api } = testSources();
    const claims = await api.results.getPatentSection("US-11111111-B2", "claims");
    if (claims.section !== "claims") throw new Error("wrong section");
    expect(claims.claims[0].text).toContain("pitch actuator");

    const family = await api.results.getPatentSection("US-11111111-B2", "family");
    if (family.section !== "family") throw new Error("wrong section");
    expect(family.members.length).toBeGreaterThan(0);
  });
});

describe("exportExcel", () => {
  it("produces a CSV blob of the filtered rows", async () => {
    const { api } = testSources();
    const blob = await api.results.exportExcel(
      "s-1",
      resultsQuerySchema.parse({ filters: { assignees: ["Blue Hull"] } })
    );
    const text = await blob.text();
    expect(text.split("\n")).toHaveLength(2);
    expect(text).toContain("US-22222222-A1");
  });
});
