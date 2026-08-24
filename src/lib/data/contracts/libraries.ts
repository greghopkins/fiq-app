import { z } from "zod";
import { searchTypeSchema } from "./searches";

/** API-CHANGES #1 — stats + creator embedded, no second round-trip. */
export const libraryRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  details: z.string(),
  /** Identity color used by rail dots and collapsed-rail letter tiles. */
  color: z.string(),
  isDefault: z.boolean(),
  isArchived: z.boolean(),
  createdBy: z.object({
    id: z.string(),
    displayName: z.string(),
  }),
  collaboratorCount: z.number().int().nonnegative(),
  searchCount: z.number().int().nonnegative(),
  artifactAndBookmarkCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type LibraryRow = z.infer<typeof libraryRowSchema>;

export const libraryInputSchema = z.object({
  name: z.string().min(1),
  details: z.string().default(""),
  color: z.string().optional(),
});
export type LibraryInput = z.infer<typeof libraryInputSchema>;

/** API-CHANGES #2 — one cheap call powers rail tree, tabs, and the ⌘K index. */
export const librarySummarySchema = z.object({
  libId: z.string(),
  searches: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      type: searchTypeSchema,
      resultCount: z.number().int().nonnegative(),
      isArchived: z.boolean(),
    })
  ),
  artifactCount: z.number().int().nonnegative(),
  bookmarkCount: z.number().int().nonnegative(),
  /** thread counts keyed by search id */
  threadCounts: z.record(z.string(), z.number().int().nonnegative()),
});
export type LibrarySummary = z.infer<typeof librarySummarySchema>;

export interface LibrariesApi {
  list(q?: { query?: string; includeArchived?: boolean }): Promise<LibraryRow[]>;
  summary(libId: string): Promise<LibrarySummary>;
  create(input: LibraryInput): Promise<LibraryRow>;
  update(id: string, patch: Partial<LibraryInput>): Promise<LibraryRow>;
  setDefault(id: string): Promise<void>;
  archive(id: string, on: boolean): Promise<void>;
  delete(id: string): Promise<void>;
}
