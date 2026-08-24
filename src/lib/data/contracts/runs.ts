import { z } from "zod";

/** Captive-run choreography stages (DESIGN-SPEC §6, API-CHANGES #4). */
export const runStageSchema = z.enum(["parse", "embed", "scan", "score", "group"]);
export type RunStage = z.infer<typeof runStageSchema>;

export const runEventSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("progress"),
    stage: runStageSchema,
    /** 0–100 across the whole run, not per stage. */
    pct: z.number().min(0).max(100),
    candidateCount: z.number().int().nonnegative(),
    elapsedMs: z.number().nonnegative(),
  }),
  z.object({
    kind: z.literal("complete"),
    elapsedMs: z.number().nonnegative(),
    resultCount: z.number().int().nonnegative(),
  }),
  z.object({
    kind: z.literal("failed"),
    reason: z.string(),
  }),
]);
export type RunEvent = z.infer<typeof runEventSchema>;

export const artifactEventSchema = z.object({
  artifactId: z.string(),
  status: z.enum(["queued", "processing", "processed", "failed"]),
});
export type ArtifactEvent = z.infer<typeof artifactEventSchema>;

/** API-CHANGES #4 — push, not poll. Future impl: SSE. */
export interface RunsApi {
  subscribeRun(searchId: string, cb: (e: RunEvent) => void): () => void;
  subscribeArtifactProcessing(
    libId: string,
    cb: (e: ArtifactEvent) => void
  ): () => void;
}
