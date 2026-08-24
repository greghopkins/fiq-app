import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  accountOverviewSchema,
  artifactRowSchema,
  clusteringMetaSchema,
  aggregatesSchema,
  libraryRowSchema,
  patentOverviewSchema,
  patentSectionSchema,
  resultRowSchema,
  searchRowSchema,
  sessionSchema,
  threadSchema,
} from "../../contracts";
import { hydrofoilSeed as seed } from "./index";

/* The seed is the app's ground truth — validate shape and referential
 * integrity so prototype-lift mistakes fail loudly here, not in a page. */

describe("hydrofoil seed shape", () => {
  it("validates against the contracts", () => {
    sessionSchema.parse(seed.session);
    accountOverviewSchema.parse(seed.accountOverview);
    z.array(libraryRowSchema).parse(seed.libraries);
    z.array(searchRowSchema).parse(seed.searches);
    z.array(threadSchema).parse(seed.threads);
    z.array(artifactRowSchema).parse(seed.artifacts);
    for (const rows of Object.values(seed.resultsBySearch)) {
      z.array(resultRowSchema).parse(rows);
    }
    for (const agg of Object.values(seed.aggregatesBySearch)) {
      aggregatesSchema.parse(agg);
    }
    for (const meta of Object.values(seed.clusteringBySearch)) {
      clusteringMetaSchema.parse(meta);
    }
    for (const p of Object.values(seed.patents)) patentOverviewSchema.parse(p);
    for (const sections of Object.values(seed.patentSections)) {
      for (const s of sections) patentSectionSchema.parse(s);
    }
  });

  it("matches the prototypes' headline numbers", () => {
    expect(seed.libraries.filter((l) => !l.isArchived)).toHaveLength(14);
    expect(seed.libraries.filter((l) => l.isArchived)).toHaveLength(2);
    const hf = seed.searches.filter((s) => s.libId === "lib-hydrofoil");
    expect(hf.filter((s) => !s.isArchived)).toHaveLength(20);
    expect(hf.filter((s) => s.isArchived)).toHaveLength(1);
    expect(seed.resultsBySearch["srch-hf-01"]).toHaveLength(12);
    expect(seed.resultsBySearch["srch-hf-03"]).toHaveLength(15);
    expect(seed.resultsBySearch["srch-hf-04"]).toHaveLength(12);
    expect(seed.clusteringBySearch["srch-hf-01"].groups).toHaveLength(8);
    expect(seed.clusteringBySearch["srch-hf-01"].ungroupedCount).toBe(134);
    expect(seed.innovationCounts["lib-hydrofoil"]).toEqual({
      artifacts: 3,
      bookmarks: 48,
    });
    // 3 + 48 = fiq-01's 51 docs
    expect(
      seed.libraries.find((l) => l.id === "lib-hydrofoil")!
        .artifactAndBookmarkCount
    ).toBe(51);
  });

  it("keeps referential integrity across domains", () => {
    const libIds = new Set(seed.libraries.map((l) => l.id));
    const searchIds = new Set(seed.searches.map((s) => s.id));
    const searchById = new Map(seed.searches.map((s) => [s.id, s]));

    for (const s of seed.searches) expect(libIds.has(s.libId)).toBe(true);

    for (const key of [
      ...Object.keys(seed.resultsBySearch),
      ...Object.keys(seed.aggregatesBySearch),
      ...Object.keys(seed.clusteringBySearch),
    ]) {
      expect(searchIds.has(key)).toBe(true);
    }

    // Every seeded row's patent has an overview, and group ids resolve.
    for (const [searchId, rows] of Object.entries(seed.resultsBySearch)) {
      const groups = new Set(
        seed.clusteringBySearch[searchId]?.groups.map((g) => g.id) ?? []
      );
      for (const row of rows) {
        expect(seed.patents[row.ucid], `overview for ${row.ucid}`).toBeDefined();
        if (row.groupId !== null) {
          expect(groups.has(row.groupId), `group ${row.groupId}`).toBe(true);
        }
      }
    }

    for (const t of seed.threads) {
      expect(libIds.has(t.libId)).toBe(true);
      if (t.searchId !== null) expect(searchIds.has(t.searchId)).toBe(true);
      // Declared counts may exceed shipped messages, never the reverse.
      expect(t.messageCount).toBeGreaterThanOrEqual(t.messages.length);
    }

    for (const a of seed.artifacts) {
      expect(libIds.has(a.libId)).toBe(true);
      if (a.kind === "bookmark") {
        const from = searchById.get(a.fromSearchId);
        expect(from, `bookmark source ${a.fromSearchId}`).toBeDefined();
        expect(from!.name).toBe(a.fromSearchName);
      }
    }

    for (const id of seed.defaultPins.libs) expect(libIds.has(id)).toBe(true);
    for (const id of seed.defaultPins.searches)
      expect(searchIds.has(id)).toBe(true);

    expect(searchIds.has(seed.runningScenarioSearchId)).toBe(true);

    // Declared library searchCount matches actual active searches.
    for (const lib of seed.libraries) {
      const active = seed.searches.filter(
        (s) => s.libId === lib.id && !s.isArchived
      ).length;
      expect(active, `searchCount for ${lib.id}`).toBe(lib.searchCount);
    }
  });

  it("cites resolvable patents from thread messages", () => {
    const norm = (s: string) => s.replace(/[^a-z0-9]/gi, "").toUpperCase();
    const ucids = Object.keys(seed.patents).map(norm);
    const citations = [
      ...seed.threads.flatMap((t) => t.messages.flatMap((m) => m.citations)),
      ...seed.cannedReplies.flatMap((r) => r.citations),
    ];
    expect(citations.length).toBeGreaterThan(0);
    for (const c of citations) {
      const target = norm(c.patentId);
      expect(
        ucids.some((u) => u.startsWith(target)),
        `citation ${c.patentId} resolves`
      ).toBe(true);
    }
  });
});
