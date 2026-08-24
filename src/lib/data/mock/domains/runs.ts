import type { ArtifactEvent, RunEvent, RunsApi, RunStage } from "../../contracts";
import type { MockEngine } from "../engine";
import type { MockStore } from "../store";

/** Captive-run choreography (DESIGN-SPEC §6): staged, with live counts. */
const STAGES: {
  stage: RunStage;
  durationMs: number;
  fromPct: number;
  toPct: number;
}[] = [
  { stage: "parse", durationMs: 1200, fromPct: 0, toPct: 8 },
  { stage: "embed", durationMs: 2200, fromPct: 8, toPct: 28 },
  { stage: "scan", durationMs: 4200, fromPct: 28, toPct: 68 },
  { stage: "score", durationMs: 2600, fromPct: 68, toPct: 92 },
  { stage: "group", durationMs: 1800, fromPct: 92, toPct: 100 },
];

const TICK_MS = 300;
/** Candidates climb through scan, then narrow while scoring. */
const PEAK_CANDIDATES = 52_340;

function candidatesAt(stage: RunStage, stageProgress: number, resultCount: number): number {
  switch (stage) {
    case "parse":
      return 0;
    case "embed":
      return 0;
    case "scan":
      return Math.round(PEAK_CANDIDATES * stageProgress);
    case "score":
      return Math.round(
        PEAK_CANDIDATES - (PEAK_CANDIDATES - resultCount) * stageProgress
      );
    case "group":
      return resultCount;
    default: {
      const exhaustive: never = stage;
      return exhaustive;
    }
  }
}

export function createRunsApi(engine: MockEngine, store: MockStore): RunsApi {
  return {
    subscribeRun(searchId, cb: (e: RunEvent) => void) {
      let cancelled = false;
      let timer: ReturnType<typeof setTimeout> | null = null;
      const startedAt = engine.nowMs();
      const scale = engine.timeScale;
      const resultCount =
        store.seed.resultsBySearch[searchId]?.length ??
        store.searches.find((s) => s.id === searchId)?.resultCount ??
        0;

      const timeline: { at: number; event: RunEvent }[] = [];
      let offset = 0;
      for (const s of STAGES) {
        const ticks = Math.max(1, Math.round(s.durationMs / TICK_MS));
        for (let i = 1; i <= ticks; i++) {
          const progress = i / ticks;
          timeline.push({
            at: offset + s.durationMs * progress,
            event: {
              kind: "progress",
              stage: s.stage,
              pct: Math.round(s.fromPct + (s.toPct - s.fromPct) * progress),
              candidateCount: candidatesAt(s.stage, progress, resultCount),
              elapsedMs: Math.round(offset + s.durationMs * progress),
            },
          });
        }
        offset += s.durationMs;
      }
      timeline.push({
        at: offset,
        event: { kind: "complete", elapsedMs: offset, resultCount },
      });

      let index = 0;
      const scheduleNext = () => {
        if (cancelled || index >= timeline.length) return;
        const next = timeline[index];
        const elapsed = engine.nowMs() - startedAt;
        timer = setTimeout(
          () => {
            index += 1;
            cb(next.event);
            if (next.event.kind === "complete") {
              store.completedRuns.add(searchId);
              const search = store.searches.find((s) => s.id === searchId);
              if (search) {
                search.status = "ready";
                search.resultCount = resultCount;
                search.lastRunAt = engine.nowIso();
              }
              return;
            }
            scheduleNext();
          },
          Math.max(0, next.at * scale - elapsed)
        );
      };
      scheduleNext();

      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
      };
    },

    subscribeArtifactProcessing(libId, cb: (e: ArtifactEvent) => void) {
      let cancelled = false;
      const timers: ReturnType<typeof setTimeout>[] = [];
      const scale = engine.timeScale;

      const pending = store
        .artifactsFor(libId)
        .filter(
          (a) =>
            a.kind === "artifact" &&
            (a.processingStatus === "queued" || a.processingStatus === "processing")
        );

      pending.forEach((artifact, i) => {
        if (artifact.kind !== "artifact") return;
        const base = 900 * (i + 1);
        timers.push(
          setTimeout(() => {
            if (!cancelled)
              cb({ artifactId: artifact.id, status: "processing" });
          }, base * scale)
        );
        timers.push(
          setTimeout(
            () => {
              if (cancelled) return;
              store.markUploadProcessed(artifact.id);
              cb({ artifactId: artifact.id, status: "processed" });
            },
            (base + 1600) * scale
          )
        );
      });

      return () => {
        cancelled = true;
        for (const t of timers) clearTimeout(t);
      };
    },
  };
}
