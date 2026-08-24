import type {
  AccountOverview,
  Aggregates,
  ArtifactRow,
  ClusteringMeta,
  LibraryRow,
  PatentOverview,
  PatentSection,
  Pins,
  ResultRow,
  SearchRow,
  Session,
  Thread,
} from "../../contracts";

/**
 * The deterministic hydrofoil dataset lifted from the prototypes.
 * Seed data is immutable — user-authored state overlays it (store.ts).
 */
export interface SeedData {
  session: Session;
  accountOverview: AccountOverview;
  libraries: LibraryRow[];
  /** All searches across libraries. */
  searches: SearchRow[];
  resultsBySearch: Record<string, ResultRow[]>;
  /**
   * Corpus-level aggregates for seeded searches (the prototypes' charts are
   * static and describe the full 412-result corpus, not the 12 sample rows).
   * Searches absent here get aggregates computed from their rows.
   */
  aggregatesBySearch: Record<string, Aggregates>;
  clusteringBySearch: Record<string, ClusteringMeta>;
  /** Patent overviews by ucid (superset of visible rows). */
  patents: Record<string, PatentOverview>;
  /** Lazy drawer sections by ucid. */
  patentSections: Record<string, PatentSection[]>;
  threads: Thread[];
  /** Uploads and seeded bookmark rows across libraries. */
  artifacts: ArtifactRow[];
  /**
   * Declared Innovation Library chip counts (fiq-02 claims 3 artifacts and
   * 48 bookmarks while shipping 6 sample rows). User deltas add on top.
   * Libraries absent here derive counts from artifacts/rows directly.
   */
  innovationCounts: Record<string, { artifacts: number; bookmarks: number }>;
  defaultPins: Pins;
  /** Assistant replies cycled deterministically by sendMessage. */
  cannedReplies: { text: string; citations: { patentId: string }[] }[];
  /** The search held captive by ?scenario=running. */
  runningScenarioSearchId: string;
}
