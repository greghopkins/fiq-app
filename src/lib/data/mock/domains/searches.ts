import type { SearchesApi, SearchRow } from "../../contracts";
import { DataError, searchInputSchema } from "../../contracts";
import type { MockEngine } from "../engine";
import type { MockStore } from "../store";
import { parseOrThrow } from "../validate";

export function createSearchesApi(
  engine: MockEngine,
  store: MockStore
): SearchesApi {
  let created = 0;

  function find(id: string): SearchRow {
    const row = store.searches.find((s) => s.id === id);
    if (!row) throw new DataError("notFound", `Search ${id} not found`);
    return row;
  }

  function withScenarioStatus(row: SearchRow): SearchRow {
    if (
      engine.scenario === "running" &&
      row.id === store.seed.runningScenarioSearchId &&
      !store.completedRuns.has(row.id)
    ) {
      return { ...row, status: "running", resultCount: 0 };
    }
    return row;
  }

  return {
    async listByLibrary(libId) {
      await engine.touch();
      const lib = store.libraries.find((l) => l.id === libId);
      if (!lib) throw new DataError("notFound", `Library ${libId} not found`);
      if (engine.scenario === "empty" && lib.isDefault) return [];
      return store.searches
        .filter((s) => s.libId === libId)
        .map((s) =>
          structuredClone({
            ...withScenarioStatus(s),
            /* Declared seed count + user delta (prototypes declare more
             * bookmarks than the sample rows they ship). */
            bookmarkCount: s.bookmarkCount + store.bookmarkDelta(s.id),
          })
        );
    },

    async create(input) {
      await engine.touch();
      const parsed = parseOrThrow(searchInputSchema, input, "search input");
      created += 1;
      const row: SearchRow = {
        id: `srch-usr-${created}`,
        libId: parsed.libId,
        name: parsed.name,
        type: parsed.type,
        description:
          parsed.type === "utility"
            ? parsed.inventionDescription
            : parsed.type === "design"
              ? parsed.description || null
              : null,
        resultCount: 0,
        bookmarkCount: 0,
        createdAt: engine.nowIso(),
        lastRunAt: null,
        isArchived: false,
        status: "running",
        queryImageUrl: parsed.type === "design" ? parsed.queryImageUrl : null,
        seedPatentIds: parsed.type === "portfolio" ? parsed.patentIds : [],
      };
      store.searches.push(row);
      const lib = store.libraries.find((l) => l.id === parsed.libId);
      if (lib) lib.searchCount += 1;
      return structuredClone(row);
    },

    async refresh(id) {
      await engine.touch();
      const row = find(id);
      row.status = "running";
      return {
        searchId: id,
        runId: `run-${id}-${engine.nowMs()}`,
        startedAt: engine.nowIso(),
      };
    },

    async archive(id, on) {
      await engine.touch();
      find(id).isArchived = on;
    },

    async delete(id) {
      await engine.touch();
      const row = find(id);
      const idx = store.searches.indexOf(row);
      store.searches.splice(idx, 1);
      const lib = store.libraries.find((l) => l.id === row.libId);
      if (lib && lib.searchCount > 0) lib.searchCount -= 1;
    },
  };
}
