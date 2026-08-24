import { z } from "zod";
import type { ArtifactRow, ArtifactsApi, FileMeta } from "../../contracts";
import { DataError, fileMetaSchema } from "../../contracts";
import type { MockEngine } from "../engine";
import type { MockStore } from "../store";
import { parseOrThrow } from "../validate";

export function createArtifactsApi(
  engine: MockEngine,
  store: MockStore
): ArtifactsApi {
  let uploaded = 0;

  return {
    async list(libId) {
      await engine.touch();
      if (!store.libraries.some((l) => l.id === libId)) {
        throw new DataError("notFound", `Library ${libId} not found`);
      }
      return store.artifactsFor(libId);
    },

    async upload(libId, files: FileMeta[]) {
      await engine.touch();
      const parsed = parseOrThrow(z.array(fileMetaSchema).min(1), files, "files");
      const rows: ArtifactRow[] = parsed.map((f) => {
        uploaded += 1;
        return {
          kind: "artifact",
          id: `art-usr-${engine.nowMs()}-${uploaded}`,
          libId,
          name: f.displayName ?? f.name,
          notes: f.notes ?? null,
          fileType: f.type,
          sizeBytes: f.size,
          processingStatus: "queued",
          uploadedAt: engine.nowIso(),
        };
      });
      store.addUploads(rows);
      return rows;
    },

    async delete(id) {
      await engine.touch();
      if (!store.deleteUpload(id) && !store.tombstoneSeedArtifact(id)) {
        throw new DataError("notFound", `Artifact ${id} not found`);
      }
    },
  };
}
