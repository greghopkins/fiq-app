import { z } from "zod";

export const searchTypeSchema = z.enum(["utility", "design", "portfolio"]);
export type SearchType = z.infer<typeof searchTypeSchema>;

export const searchStatusSchema = z.enum(["ready", "running", "failed"]);
export type SearchStatus = z.infer<typeof searchStatusSchema>;

export const searchRowSchema = z.object({
  id: z.string(),
  libId: z.string(),
  name: z.string(),
  type: searchTypeSchema,
  description: z.string().nullable(),
  resultCount: z.number().int().nonnegative(),
  bookmarkCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  lastRunAt: z.string().nullable(),
  isArchived: z.boolean(),
  status: searchStatusSchema,
  /** Design searches only. */
  queryImageUrl: z.string().nullable(),
  seedPatentIds: z.array(z.string()),
});
export type SearchRow = z.infer<typeof searchRowSchema>;

/** Utility composer filters (refined against fiq-03 in M5). */
export const utilityFiltersSchema = z.object({
  filingDateFrom: z.string().nullable().default(null),
  filingDateTo: z.string().nullable().default(null),
  priorityDateFrom: z.string().nullable().default(null),
  priorityDateTo: z.string().nullable().default(null),
  publicationDateFrom: z.string().nullable().default(null),
  publicationDateTo: z.string().nullable().default(null),
  publicationType: z.enum(["all", "application", "grant"]).default("all"),
  jurisdictions: z.array(z.string()).default([]),
  assignees: z
    .object({
      include: z.array(z.string()).default([]),
      exclude: z.array(z.string()).default([]),
    })
    .default({ include: [], exclude: [] }),
});
export type UtilityFilters = z.infer<typeof utilityFiltersSchema>;

const searchInputBase = z.object({
  libId: z.string(),
  name: z.string().min(1),
});

/** Discriminated union: utility | design | portfolio (API-CHANGES #3 note). */
export const searchInputSchema = z.discriminatedUnion("type", [
  searchInputBase.extend({
    type: z.literal("utility"),
    inventionDescription: z.string().min(1),
    filters: utilityFiltersSchema.default(utilityFiltersSchema.parse({})),
    artifactIds: z.array(z.string()).default([]),
  }),
  searchInputBase.extend({
    type: z.literal("design"),
    queryImageUrl: z.string(),
    description: z.string().default(""),
    locarnoCodes: z.array(z.string()).default([]),
    country: z.string().nullable().default(null),
    emphasis: z.string().max(200).default(""),
  }),
  searchInputBase.extend({
    type: z.literal("portfolio"),
    patentIds: z.array(z.string()).min(1),
    assignees: z.array(z.string()).default([]),
    jurisdictions: z.array(z.string()).default([]),
    grouping: z.string().default("coherence"),
  }),
]);
export type SearchInput = z.infer<typeof searchInputSchema>;

export const runHandleSchema = z.object({
  searchId: z.string(),
  runId: z.string(),
  startedAt: z.string(),
});
export type RunHandle = z.infer<typeof runHandleSchema>;

export interface SearchesApi {
  listByLibrary(libId: string): Promise<SearchRow[]>;
  create(input: SearchInput): Promise<SearchRow>;
  refresh(id: string): Promise<RunHandle>;
  archive(id: string, on: boolean): Promise<void>;
  delete(id: string): Promise<void>;
}
