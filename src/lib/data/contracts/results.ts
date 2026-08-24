import { z } from "zod";

/** One source of truth for charts, chips, and rows (DESIGN-SPEC §7). */
export const resultsFiltersSchema = z.object({
  assignees: z.array(z.string()).default([]),
  jurisdictions: z.array(z.string()).default([]),
  years: z.array(z.number().int()).default([]),
  groupIds: z.array(z.string()).default([]),
  ipc: z.array(z.string()).default([]),
  bookmarkedOnly: z.boolean().default(false),
});
export type ResultsFilters = z.infer<typeof resultsFiltersSchema>;

export const resultsQuerySchema = z.object({
  keyword: z.string().default(""),
  filters: resultsFiltersSchema.default(resultsFiltersSchema.parse({})),
  sort: z
    .object({
      field: z.enum(["rank", "similarity", "priorityDate", "assignee", "title"]),
      dir: z.enum(["asc", "desc"]),
    })
    .nullable()
    .default(null),
  page: z
    .object({
      index: z.number().int().nonnegative(),
      size: z.number().int().positive(),
    })
    .default({ index: 0, size: 50 }),
});
export type ResultsQuery = z.infer<typeof resultsQuerySchema>;

export const resultRowSchema = z.object({
  ucid: z.string(),
  rank: z.number().int().positive(),
  title: z.string(),
  assignee: z.string(),
  priorityDate: z.string(),
  filedDate: z.string().nullable(),
  jurisdiction: z.string(),
  ipc: z.array(z.string()),
  publicationType: z.enum(["application", "grant"]),
  /** Estimated legal status — string until the full vocabulary lands in M6. */
  legalStatus: z.string(),
  /** 0–100; rendered as mono % + 4-bar ScoreBucket. */
  similarity: z.number().min(0).max(100),
  groupId: z.string().nullable(),
  groupName: z.string().nullable(),
  bookmarked: z.boolean(),
  thumbnailUrl: z.string().nullable(),
  /** Design-card caption under the figure, e.g. "FIG. 1 — perspective". */
  figureLabel: z.string().nullable(),
  /** Utility searches with an invention description carry the alike/differs pair. */
  comparison: z
    .object({ alike: z.string(), differs: z.string() })
    .nullable(),
});
export type ResultRow = z.infer<typeof resultRowSchema>;

/** API-CHANGES #3 — aggregates ship server-side with the rows. They describe
 * the corpus (the prototypes' charts are static), not the filtered subset. */
export const aggregatesSchema = z.object({
  assignees: z.array(
    z.object({
      name: z.string(),
      count: z.number().int(),
      /** Chart series color when the prototype pins one. */
      color: z.string().optional(),
    })
  ),
  jurisdictions: z.array(z.object({ code: z.string(), count: z.number().int() })),
  /** Filings by year × relevance band (stacked chart in fiq-04). */
  years: z.array(
    z.object({
      year: z.number().int(),
      high: z.number().int(),
      medium: z.number().int(),
      low: z.number().int(),
    })
  ),
  ipc: z.array(
    z.object({
      code: z.string(),
      count: z.number().int(),
      /** Treemap label, e.g. "Hulls & foils". */
      label: z.string().optional(),
    })
  ),
});
export type Aggregates = z.infer<typeof aggregatesSchema>;

export const clusteringStatusSchema = z.enum([
  "queued",
  "running",
  "regrouping",
  "failed",
  "complete",
]);

export const clusterGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  count: z.number().int().nonnegative(),
  /** "Avg match" 0–100 (the group card's bar in fiq-04). */
  avgScore: z.number().min(0).max(100),
  color: z.string(),
});
export type ClusterGroup = z.infer<typeof clusterGroupSchema>;

export const clusteringMetaSchema = z.object({
  status: clusteringStatusSchema,
  groupCount: z.number().int().nonnegative(),
  /** "134 results didn't cluster confidently and stay ungrouped." */
  ungroupedCount: z.number().int().nonnegative(),
  groups: z.array(clusterGroupSchema),
});
export type ClusteringMeta = z.infer<typeof clusteringMetaSchema>;

export const resultsPayloadSchema = z.object({
  rows: z.array(resultRowSchema),
  /** Total row count after filters, before paging. */
  total: z.number().int().nonnegative(),
  aggregates: aggregatesSchema,
  clustering: clusteringMetaSchema,
});
export type ResultsPayload = z.infer<typeof resultsPayloadSchema>;

/** API-CHANGES #6 — eager overview; sections load lazily per drawer tab. */
export const patentOverviewSchema = z.object({
  ucid: z.string(),
  title: z.string(),
  abstract: z.string(),
  assignee: z.string(),
  priorityDate: z.string(),
  filedDate: z.string().nullable(),
  publishedDate: z.string().nullable(),
  jurisdiction: z.string(),
  publicationType: z.enum(["application", "grant"]),
  legalStatus: z.string(),
  ipc: z.array(z.string()),
  groupId: z.string().nullable(),
  groupName: z.string().nullable(),
  similarity: z.number().min(0).max(100).nullable(),
  /** The "Why it matched your invention" paragraph (utility searches). */
  matchRationale: z.string().nullable(),
  comparison: z
    .object({ alike: z.string(), differs: z.string() })
    .nullable(),
  drawings: z.array(z.string()),
  externalUrl: z.string().nullable(),
});
export type PatentOverview = z.infer<typeof patentOverviewSchema>;

export const patentSectionNameSchema = z.enum([
  "claims",
  "description",
  "family",
  "citations",
]);
export type PatentSectionName = z.infer<typeof patentSectionNameSchema>;

export const patentSectionSchema = z.discriminatedUnion("section", [
  z.object({
    ucid: z.string(),
    section: z.literal("claims"),
    claims: z.array(z.object({ number: z.number().int(), text: z.string() })),
    /** Declared totals when only a sample ships ("18 claims · 2 independent"). */
    totalCount: z.number().int().optional(),
    independentCount: z.number().int().optional(),
  }),
  z.object({
    ucid: z.string(),
    section: z.literal("description"),
    paragraphs: z.array(z.string()),
  }),
  z.object({
    ucid: z.string(),
    section: z.literal("family"),
    members: z.array(
      z.object({
        ucid: z.string(),
        jurisdiction: z.string(),
        kind: z.string(),
        date: z.string(),
      })
    ),
  }),
  z.object({
    ucid: z.string(),
    section: z.literal("citations"),
    cited: z.array(z.string()),
    citedBy: z.array(z.string()),
    /** Declared totals when only a sample ships ("Cited · 12", "+9 more"). */
    totalCited: z.number().int().optional(),
    totalCitedBy: z.number().int().optional(),
  }),
]);
export type PatentSection = z.infer<typeof patentSectionSchema>;

export interface ResultsApi {
  /** API-CHANGES #3: one consolidated payload. */
  getResults(searchId: string, q: ResultsQuery): Promise<ResultsPayload>;
  getPatentOverview(ucid: string): Promise<PatentOverview>;
  getPatentSection(ucid: string, s: PatentSectionName): Promise<PatentSection>;
  /** API-CHANGES #6: citation → row context (rank, score, bookmark state). */
  resolve(searchId: string, patentId: string): Promise<ResultRow>;
  toggleBookmark(searchId: string, ucid: string): Promise<void>;
  /** Deferred parity — mock produces a small deterministic export. */
  exportExcel(searchId: string, q: ResultsQuery): Promise<Blob>;
}
