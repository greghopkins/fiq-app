import { z } from "zod";

export const processingStatusSchema = z.enum([
  "queued",
  "processing",
  "processed",
  "failed",
]);
export type ProcessingStatus = z.infer<typeof processingStatusSchema>;

/** The Innovation Library mixes uploaded artifacts and patent bookmarks. */
export const artifactRowSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("artifact"),
    id: z.string(),
    libId: z.string(),
    name: z.string(),
    notes: z.string().nullable(),
    fileType: z.string(),
    /** Rendered as "PDF · 2.1 MB" in the doc list; null = unknown. */
    sizeBytes: z.number().int().nonnegative().nullable(),
    processingStatus: processingStatusSchema,
    uploadedAt: z.string(),
  }),
  z.object({
    kind: z.literal("bookmark"),
    id: z.string(),
    libId: z.string(),
    ucid: z.string(),
    title: z.string(),
    fromSearchId: z.string(),
    fromSearchName: z.string(),
    bookmarkedAt: z.string(),
  }),
]);
export type ArtifactRow = z.infer<typeof artifactRowSchema>;

export const fileMetaSchema = z.object({
  name: z.string().min(1),
  type: z.string(),
  size: z.number().int().nonnegative(),
  displayName: z.string().optional(),
  notes: z.string().optional(),
});
export type FileMeta = z.infer<typeof fileMetaSchema>;

export interface ArtifactsApi {
  list(libId: string): Promise<ArtifactRow[]>;
  upload(libId: string, files: FileMeta[]): Promise<ArtifactRow[]>;
  delete(id: string): Promise<void>;
}
