import type { DataSources } from "../contracts";
import { createAccountApi } from "./domains/account";
import { createArtifactsApi } from "./domains/artifacts";
import { createLibrariesApi } from "./domains/libraries";
import { createPrefsApi } from "./domains/prefs";
import { createResearchApi } from "./domains/research";
import { createResultsApi } from "./domains/results";
import { createRunsApi } from "./domains/runs";
import { createSearchesApi } from "./domains/searches";
import { createSessionApi } from "./domains/session";
import { MockEngine } from "./engine";
import { hydrofoilSeed } from "./seed";
import type { SeedData } from "./seed/types";
import { MockStore } from "./store";

export function createMockDataSources(options?: {
  engine?: MockEngine;
  seed?: SeedData;
}): DataSources {
  const engine = options?.engine ?? new MockEngine();
  const seed = options?.seed ?? hydrofoilSeed;
  const store = new MockStore(engine, seed);
  return {
    session: createSessionApi(engine, store),
    libraries: createLibrariesApi(engine, store),
    searches: createSearchesApi(engine, store),
    results: createResultsApi(engine, store),
    runs: createRunsApi(engine, store),
    research: createResearchApi(engine, store),
    artifacts: createArtifactsApi(engine, store),
    account: createAccountApi(engine, store),
    prefs: createPrefsApi(engine, store),
  };
}
