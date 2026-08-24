import type {
  ClusteringMeta,
  PatentOverview,
  PatentSection,
  PatentSectionName,
  ResultRow,
  ResultsApi,
  ResultsPayload,
  ResultsQuery,
} from "../../contracts";
import { DataError, resultsQuerySchema } from "../../contracts";
import type { MockEngine } from "../engine";
import { computeAggregates, filterRows, pageRows, sortRows } from "../query";
import type { MockStore } from "../store";
import { parseOrThrow } from "../validate";

const RUNNING_CLUSTERING: ClusteringMeta = {
  status: "running",
  groupCount: 0,
  ungroupedCount: 0,
  groups: [],
};

/** Loose patent-id matching: US-11296550-B2 ≈ US11296550B2 ≈ us 11296550 b2. */
function normalizeId(id: string): string {
  return id.replace(/[^a-z0-9]/gi, "").toUpperCase();
}

/** Deterministic synthesized sections for patents the seed doesn't spell out. */
function synthesizeSection(
  overview: PatentOverview,
  section: PatentSectionName
): PatentSection {
  const { ucid, abstract, jurisdiction } = overview;
  switch (section) {
    case "claims": {
      const sentences = abstract.split(/(?<=\.)\s+/).filter(Boolean);
      const claims = (sentences.length > 0 ? sentences : [abstract]).map(
        (text, i) => ({
          number: i + 1,
          text: i === 0 ? text : `The system of claim ${i}, wherein ${text.charAt(0).toLowerCase()}${text.slice(1)}`,
        })
      );
      return { ucid, section, claims };
    }
    case "description":
      return {
        ucid,
        section,
        paragraphs: [
          `FIELD. ${abstract}`,
          "BACKGROUND. Conventional approaches in this field suffer from efficiency and control limitations that the present disclosure addresses.",
          "SUMMARY. The disclosed embodiments improve upon the prior art through the arrangement described in the independent claims.",
        ],
      };
    case "family": {
      const digits = ucid.replace(/\D/g, "").slice(-7) || "0000000";
      return {
        ucid,
        section,
        members: [
          {
            ucid,
            jurisdiction,
            kind: "granted",
            date: overview.publishedDate ?? overview.priorityDate,
          },
          {
            ucid: `WO-${digits}-A1`,
            jurisdiction: "WO",
            kind: "application",
            date: overview.priorityDate,
          },
        ],
      };
    }
    case "citations":
      return { ucid, section, cited: [], citedBy: [] };
    default: {
      const exhaustive: never = section;
      return exhaustive;
    }
  }
}

export function createResultsApi(
  engine: MockEngine,
  store: MockStore
): ResultsApi {
  function requireSearch(searchId: string) {
    const search = store.searches.find((s) => s.id === searchId);
    if (!search) throw new DataError("notFound", `Search ${searchId} not found`);
    return search;
  }

  function captive(searchId: string): boolean {
    return (
      engine.scenario === "running" &&
      searchId === store.seed.runningScenarioSearchId &&
      !store.completedRuns.has(searchId)
    );
  }

  return {
    async getResults(searchId, q: ResultsQuery): Promise<ResultsPayload> {
      await engine.touch();
      requireSearch(searchId);
      const query = parseOrThrow(resultsQuerySchema, q, "results query");

      if (captive(searchId)) {
        return {
          rows: [],
          total: 0,
          aggregates: computeAggregates([]),
          clustering: RUNNING_CLUSTERING,
        };
      }

      const filtered = filterRows(store.rowsFor(searchId), query);
      const sorted = sortRows(filtered, query.sort);
      return {
        rows: pageRows(sorted, query.page),
        total: filtered.length,
        /* Seeded searches ship corpus-level aggregates (the prototypes' charts
         * are static); unseeded ones compute from the filtered rows. */
        aggregates:
          store.seed.aggregatesBySearch[searchId] ?? computeAggregates(filtered),
        clustering:
          store.seed.clusteringBySearch[searchId] ?? {
            status: "complete",
            groupCount: 0,
            ungroupedCount: 0,
            groups: [],
          },
      };
    },

    async getPatentOverview(ucid) {
      await engine.touch();
      const overview = store.seed.patents[ucid];
      if (!overview) throw new DataError("notFound", `Patent ${ucid} not found`);
      return structuredClone(overview);
    },

    async getPatentSection(ucid, section) {
      await engine.touch();
      const explicit = store.seed.patentSections[ucid]?.find(
        (s) => s.section === section
      );
      if (explicit) return structuredClone(explicit);
      const overview = store.seed.patents[ucid];
      if (!overview) throw new DataError("notFound", `Patent ${ucid} not found`);
      return synthesizeSection(overview, section);
    },

    async resolve(searchId, patentId): Promise<ResultRow> {
      await engine.touch();
      requireSearch(searchId);
      const target = normalizeId(patentId);
      const rows = store.rowsFor(searchId);
      /* Exact match first; then prefix — research citations omit kind codes
       * ("US 11,842,301" for US 11,842,301 B2). */
      const row =
        rows.find((r) => normalizeId(r.ucid) === target) ??
        rows.find((r) => normalizeId(r.ucid).startsWith(target));
      if (!row) {
        throw new DataError(
          "notFound",
          `${patentId} is not in this search's results`
        );
      }
      return structuredClone(row);
    },

    async toggleBookmark(searchId, ucid) {
      await engine.touch();
      requireSearch(searchId);
      store.toggleBookmark(searchId, ucid);
    },

    async exportExcel(searchId, q): Promise<Blob> {
      await engine.touch();
      requireSearch(searchId);
      const query = parseOrThrow(resultsQuerySchema, q, "results query");
      const rows = sortRows(filterRows(store.rowsFor(searchId), query), query.sort);
      const header = "rank,ucid,title,assignee,priorityDate,jurisdiction,similarity";
      const lines = rows.map(
        (r) =>
          `${r.rank},${r.ucid},"${r.title.replaceAll('"', '""')}","${r.assignee.replaceAll('"', '""')}",${r.priorityDate},${r.jurisdiction},${r.similarity}`
      );
      return new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
    },
  };
}
