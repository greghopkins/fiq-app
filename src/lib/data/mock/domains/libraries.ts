import type {
  LibrariesApi,
  LibraryInput,
  LibraryRow,
  LibrarySummary,
} from "../../contracts";
import { DataError, libraryInputSchema } from "../../contracts";
import type { MockEngine } from "../engine";
import type { MockStore } from "../store";
import { parseOrThrow } from "../validate";

/** Identity colors rotate for new libraries (rail dots / letter tiles). */
const NEW_LIBRARY_COLORS = ["#46C0EC", "#8B5CF6", "#10B981", "#F59E0B", "#EC4899"];

export function createLibrariesApi(
  engine: MockEngine,
  store: MockStore
): LibrariesApi {
  let created = 0;

  function find(id: string): LibraryRow {
    const row = store.libraries.find((l) => l.id === id);
    if (!row) throw new DataError("notFound", `Library ${id} not found`);
    return row;
  }

  /** scenario=empty targets the org default library (a library w/o searches). */
  function emptied(libId: string): boolean {
    return (
      engine.scenario === "empty" &&
      store.libraries.find((l) => l.id === libId)?.isDefault === true
    );
  }

  return {
    async list(q) {
      await engine.touch();
      if (engine.scenario === "first-run") return [];
      const query = q?.query?.trim().toLowerCase() ?? "";
      return store.libraries
        .filter((l) => (q?.includeArchived ?? false) || !l.isArchived)
        .filter(
          (l) =>
            query === "" ||
            l.name.toLowerCase().includes(query) ||
            l.details.toLowerCase().includes(query)
        )
        .map((l) => {
          if (emptied(l.id)) return { ...l, searchCount: 0, artifactAndBookmarkCount: 0 };
          /* Declared seed count + user delta (see store.artifactCountDeltas). */
          const d = store.artifactCountDeltas(l.id);
          return {
            ...l,
            artifactAndBookmarkCount:
              l.artifactAndBookmarkCount + d.artifacts + d.bookmarks,
          };
        });
    },

    async summary(libId): Promise<LibrarySummary> {
      await engine.touch();
      find(libId);
      if (emptied(libId)) {
        return {
          libId,
          searches: [],
          artifactCount: 0,
          bookmarkCount: 0,
          threadCounts: {},
        };
      }
      const searches = store.searches.filter((s) => s.libId === libId);
      const threadCounts: Record<string, number> = {};
      for (const t of store.threads()) {
        if (t.libId === libId && t.searchId !== null) {
          threadCounts[t.searchId] = (threadCounts[t.searchId] ?? 0) + 1;
        }
      }
      /* Chip counts = declared seed counts + user delta; libraries without a
       * declared entry (user-created) count their actual rows. */
      const declared = store.seed.innovationCounts[libId];
      const d = store.artifactCountDeltas(libId);
      const artifacts = declared ? null : store.artifactsFor(libId);
      return {
        libId,
        searches: searches.map((s) => ({
          id: s.id,
          name: s.name,
          type: s.type,
          resultCount: s.resultCount,
          isArchived: s.isArchived,
        })),
        artifactCount: declared
          ? declared.artifacts + d.artifacts
          : artifacts!.filter((a) => a.kind === "artifact").length,
        bookmarkCount: declared
          ? declared.bookmarks + d.bookmarks
          : artifacts!.filter((a) => a.kind === "bookmark").length,
        threadCounts,
      };
    },

    async create(input: LibraryInput) {
      await engine.touch();
      const parsed = parseOrThrow(libraryInputSchema, input, "library input");
      created += 1;
      const row: LibraryRow = {
        id: `lib-usr-${created}`,
        name: parsed.name,
        details: parsed.details,
        color:
          parsed.color ??
          NEW_LIBRARY_COLORS[(store.libraries.length + created) % NEW_LIBRARY_COLORS.length],
        isDefault: false,
        isArchived: false,
        createdBy: {
          id: store.seed.session.user.id,
          displayName: store.seed.session.user.displayName,
        },
        collaboratorCount: 1,
        searchCount: 0,
        artifactAndBookmarkCount: 0,
        createdAt: engine.nowIso(),
        updatedAt: engine.nowIso(),
      };
      store.libraries.push(row);
      return structuredClone(row);
    },

    async update(id, patch) {
      await engine.touch();
      const row = find(id);
      if (patch.name !== undefined) row.name = patch.name;
      if (patch.details !== undefined) row.details = patch.details;
      if (patch.color !== undefined) row.color = patch.color;
      row.updatedAt = engine.nowIso();
      return structuredClone(row);
    },

    async setDefault(id) {
      await engine.touch();
      find(id);
      for (const l of store.libraries) l.isDefault = l.id === id;
    },

    async archive(id, on) {
      await engine.touch();
      const row = find(id);
      row.isArchived = on;
      row.updatedAt = engine.nowIso();
    },

    async delete(id) {
      await engine.touch();
      find(id);
      const idx = store.libraries.findIndex((l) => l.id === id);
      store.libraries.splice(idx, 1);
    },
  };
}
