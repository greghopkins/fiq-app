import { describe, expect, it } from "vitest";
import { resultsQuerySchema } from "../../contracts";
import { computeAggregates, filterRows, pageRows, sortRows } from "../query";
import { fixtureSeed } from "./fixture";

const rows = fixtureSeed().resultsBySearch["s-1"];
const baseQuery = resultsQuerySchema.parse({});

describe("filterRows", () => {
  it("matches keyword against id, title, and assignee", () => {
    const q = resultsQuerySchema.parse({ keyword: "acme" });
    expect(filterRows(rows, q).map((r) => r.ucid)).toEqual([
      "US-11111111-B2",
      "WO-33333333-A1",
    ]);
  });

  it("applies assignee, year, and bookmark filters", () => {
    expect(
      filterRows(rows, resultsQuerySchema.parse({ filters: { assignees: ["Blue Hull"] } }))
    ).toHaveLength(1);
    expect(
      filterRows(rows, resultsQuerySchema.parse({ filters: { years: [2021] } }))
    ).toHaveLength(2);
    expect(
      filterRows(rows, resultsQuerySchema.parse({ filters: { bookmarkedOnly: true } }))
    ).toHaveLength(1);
    expect(
      filterRows(rows, resultsQuerySchema.parse({ filters: { groupIds: ["g2"] } }))
    ).toHaveLength(1);
    expect(
      filterRows(rows, resultsQuerySchema.parse({ filters: { ipc: ["B63B1/30"] } }))
    ).toHaveLength(1);
  });
});

describe("sortRows", () => {
  it("defaults to rank ascending", () => {
    const shuffled = [rows[2], rows[0], rows[1]];
    expect(sortRows(shuffled, baseQuery.sort).map((r) => r.rank)).toEqual([1, 2, 3]);
  });

  it("sorts by similarity descending", () => {
    const sorted = sortRows(rows, { field: "similarity", dir: "desc" });
    expect(sorted.map((r) => r.similarity)).toEqual([92, 61, 44]);
  });
});

describe("pageRows", () => {
  it("slices by page index and size", () => {
    expect(pageRows(rows, { index: 1, size: 2 }).map((r) => r.rank)).toEqual([3]);
  });
});

describe("computeAggregates", () => {
  it("counts by assignee, jurisdiction, year band, and ipc", () => {
    const agg = computeAggregates(rows);
    expect(agg.assignees[0]).toEqual({ name: "Acme Marine", count: 2 });
    expect(agg.jurisdictions).toHaveLength(3);
    // sim 61 → medium; sim 92 → high; sim 44 → low
    expect(agg.years).toEqual([
      { year: 2019, high: 0, medium: 1, low: 0 },
      { year: 2021, high: 1, medium: 0, low: 1 },
    ]);
    expect(agg.ipc.find((i) => i.code === "B63B1/24")?.count).toBe(2);
  });
});
