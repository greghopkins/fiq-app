import type {
  ArtifactRow,
  LibraryRow,
  Message,
  ResultRow,
  SearchRow,
  Thread,
} from "../contracts";
import type { MockEngine } from "./engine";
import type { SeedData } from "./seed/types";

const BOOKMARKS_KEY = "bookmarks";
const THREADS_KEY = "threads";
const UPLOADS_KEY = "uploads";
const TOMBSTONES_KEY = "artifact-tombstones";

/** searchId → ucid → bookmarked (override over the seed flag). */
type BookmarkOverrides = Record<string, Record<string, boolean>>;

/** User-authored thread deltas persisted over the immutable seed. */
interface ThreadDeltas {
  created: Thread[];
  renamed: Record<string, string>;
  deleted: string[];
  appended: Record<string, Message[]>;
}

const EMPTY_DELTAS: ThreadDeltas = {
  created: [],
  renamed: {},
  deleted: [],
  appended: {},
};

/**
 * Mutable state over the immutable seed. Only user-authored state persists
 * (bookmarks, threads, uploads — pins/prefs live in the prefs impl).
 * Library/search CRUD is session-scoped by design (DATA-LAYER §Mock).
 */
export class MockStore {
  readonly libraries: LibraryRow[];
  readonly searches: SearchRow[];
  /** Searches whose captive run has finished this session. */
  readonly completedRuns = new Set<string>();

  constructor(
    private readonly engine: MockEngine,
    readonly seed: SeedData
  ) {
    this.libraries = structuredClone(seed.libraries);
    this.searches = structuredClone(seed.searches);
  }

  /* ----------------------------- bookmarks ----------------------------- */

  private bookmarkOverrides(): BookmarkOverrides {
    return this.engine.readJson<BookmarkOverrides>(BOOKMARKS_KEY) ?? {};
  }

  isBookmarked(searchId: string, ucid: string): boolean {
    const override = this.bookmarkOverrides()[searchId]?.[ucid];
    if (override !== undefined) return override;
    return (
      this.seed.resultsBySearch[searchId]?.find((r) => r.ucid === ucid)
        ?.bookmarked ?? false
    );
  }

  toggleBookmark(searchId: string, ucid: string): void {
    const overrides = this.bookmarkOverrides();
    const next = !this.isBookmarked(searchId, ucid);
    overrides[searchId] = { ...overrides[searchId], [ucid]: next };
    this.engine.writeJson(BOOKMARKS_KEY, overrides);
  }

  /** Seed rows with bookmark overrides applied. */
  rowsFor(searchId: string): ResultRow[] {
    const rows = this.seed.resultsBySearch[searchId] ?? [];
    const overrides = this.bookmarkOverrides()[searchId];
    if (!overrides) return rows;
    return rows.map((r) =>
      overrides[r.ucid] !== undefined ? { ...r, bookmarked: overrides[r.ucid] } : r
    );
  }

  bookmarkCount(searchId: string): number {
    return this.rowsFor(searchId).filter((r) => r.bookmarked).length;
  }

  /**
   * How far the user moved a search's bookmarks off the seed. Search cards
   * display seed.bookmarkCount + delta: the prototypes declare counts larger
   * than their shipped row samples (e.g. 12 marked, 12 rows, 2 flagged), so
   * the declared number is the truth and user toggles adjust it.
   */
  bookmarkDelta(searchId: string): number {
    const seedCount = (this.seed.resultsBySearch[searchId] ?? []).filter(
      (r) => r.bookmarked
    ).length;
    return this.bookmarkCount(searchId) - seedCount;
  }

  /* ----------------------------- artifacts ----------------------------- */

  private uploads(): ArtifactRow[] {
    return this.engine.readJson<ArtifactRow[]>(UPLOADS_KEY) ?? [];
  }

  addUploads(rows: ArtifactRow[]): void {
    this.engine.writeJson(UPLOADS_KEY, [...this.uploads(), ...rows]);
  }

  deleteUpload(id: string): boolean {
    const uploads = this.uploads();
    const next = uploads.filter((u) => u.kind !== "artifact" || u.id !== id);
    if (next.length === uploads.length) return false;
    this.engine.writeJson(UPLOADS_KEY, next);
    return true;
  }

  markUploadProcessed(id: string): void {
    const uploads = this.uploads().map((u) =>
      u.kind === "artifact" && u.id === id
        ? { ...u, processingStatus: "processed" as const }
        : u
    );
    this.engine.writeJson(UPLOADS_KEY, uploads);
  }

  private tombstones(): string[] {
    return this.engine.readJson<string[]>(TOMBSTONES_KEY) ?? [];
  }

  /** Seed uploads can't be mutated — deleting one records a tombstone. */
  tombstoneSeedArtifact(id: string): boolean {
    const exists = this.seed.artifacts.some(
      (a) => a.kind === "artifact" && a.id === id
    );
    if (!exists) return false;
    this.engine.writeJson(TOMBSTONES_KEY, [...this.tombstones(), id]);
    return true;
  }

  /**
   * Innovation Library contents: seed uploads + user uploads + bookmark rows
   * derived from CURRENT bookmark state (stays consistent with the tables).
   */
  artifactsFor(libId: string): ArtifactRow[] {
    const tombstones = this.tombstones();
    const seedUploads = this.seed.artifacts.filter(
      (a) =>
        a.kind === "artifact" && a.libId === libId && !tombstones.includes(a.id)
    );
    const userUploads = this.uploads().filter((a) => a.libId === libId);

    const seedBookmarkRows = this.seed.artifacts.filter(
      (a): a is Extract<ArtifactRow, { kind: "bookmark" }> =>
        a.kind === "bookmark" && a.libId === libId
    );
    const searchesInLib = this.searches.filter((s) => s.libId === libId);

    const overrides = this.bookmarkOverrides();
    const bookmarkRows: ArtifactRow[] = [];
    const seen = new Set<string>();
    for (const row of seedBookmarkRows) {
      /* A seed bookmark row may come from a search with no seeded result rows
       * (fiq-02 lists one from "Ride-height control"). Keep it unless the user
       * explicitly un-bookmarked that patent in that search. */
      if (overrides[row.fromSearchId]?.[row.ucid] !== false) {
        bookmarkRows.push(row);
        seen.add(`${row.fromSearchId}:${row.ucid}`);
      }
    }
    for (const search of searchesInLib) {
      for (const r of this.rowsFor(search.id)) {
        const key = `${search.id}:${r.ucid}`;
        if (r.bookmarked && !seen.has(key)) {
          seen.add(key);
          bookmarkRows.push({
            kind: "bookmark",
            id: `bm-${search.id}-${r.ucid}`,
            libId,
            ucid: r.ucid,
            title: r.title,
            fromSearchId: search.id,
            fromSearchName: search.name,
            bookmarkedAt: this.engine.nowIso(),
          });
        }
      }
    }

    return [...seedUploads, ...userUploads, ...bookmarkRows];
  }

  private baselineCache = new Map<string, { artifacts: number; bookmarks: number }>();

  /** Innovation Library counts of the pure seed (no user state applied). */
  private baselineCounts(libId: string): { artifacts: number; bookmarks: number } {
    const cached = this.baselineCache.get(libId);
    if (cached) return cached;
    const artifacts = this.seed.artifacts.filter(
      (a) => a.kind === "artifact" && a.libId === libId
    ).length;
    const seen = new Set<string>();
    let bookmarks = 0;
    for (const row of this.seed.artifacts) {
      if (row.kind === "bookmark" && row.libId === libId) {
        bookmarks += 1;
        seen.add(`${row.fromSearchId}:${row.ucid}`);
      }
    }
    for (const search of this.seed.searches.filter((s) => s.libId === libId)) {
      for (const r of this.seed.resultsBySearch[search.id] ?? []) {
        if (r.bookmarked && !seen.has(`${search.id}:${r.ucid}`)) bookmarks += 1;
      }
    }
    const counts = { artifacts, bookmarks };
    this.baselineCache.set(libId, counts);
    return counts;
  }

  /**
   * How far user actions moved the Innovation Library off the seed. Library
   * chips display seed.innovationCounts + delta (same declared-count rule as
   * bookmarkDelta — the prototype claims 48 bookmarks, ships 6 sample rows).
   */
  artifactCountDeltas(libId: string): { artifacts: number; bookmarks: number } {
    const base = this.baselineCounts(libId);
    const rows = this.artifactsFor(libId);
    return {
      artifacts: rows.filter((r) => r.kind === "artifact").length - base.artifacts,
      bookmarks: rows.filter((r) => r.kind === "bookmark").length - base.bookmarks,
    };
  }

  /* ------------------------------ threads ------------------------------ */

  private threadDeltas(): ThreadDeltas {
    return this.engine.readJson<ThreadDeltas>(THREADS_KEY) ?? EMPTY_DELTAS;
  }

  private writeThreadDeltas(d: ThreadDeltas): void {
    this.engine.writeJson(THREADS_KEY, d);
  }

  threads(): Thread[] {
    const d = this.threadDeltas();
    const all = [...structuredClone(this.seed.threads), ...structuredClone(d.created)];
    return all
      .filter((t) => !d.deleted.includes(t.id))
      .map((t) => {
        const appended = d.appended[t.id] ?? [];
        const name = d.renamed[t.id] ?? t.name;
        const messages = [...t.messages, ...appended];
        const updatedAt =
          appended.length > 0
            ? appended[appended.length - 1].createdAt
            : t.updatedAt;
        /* messageCount builds on the declared seed count, not messages.length:
         * seed threads may declare more messages than they ship (fiq-06 only
         * includes thread 1's transcript). */
        return {
          ...t,
          name,
          messages,
          messageCount: t.messageCount + appended.length,
          updatedAt,
        };
      });
  }

  createThread(thread: Thread): void {
    const d = this.threadDeltas();
    this.writeThreadDeltas({ ...d, created: [...d.created, thread] });
  }

  appendMessages(threadId: string, messages: Message[]): void {
    const d = this.threadDeltas();
    this.writeThreadDeltas({
      ...d,
      appended: {
        ...d.appended,
        [threadId]: [...(d.appended[threadId] ?? []), ...messages],
      },
    });
  }

  renameThread(threadId: string, name: string): void {
    const d = this.threadDeltas();
    this.writeThreadDeltas({ ...d, renamed: { ...d.renamed, [threadId]: name } });
  }

  deleteThread(threadId: string): void {
    const d = this.threadDeltas();
    this.writeThreadDeltas({ ...d, deleted: [...d.deleted, threadId] });
  }
}
