import type { AccountApi } from "./account";
import type { ArtifactsApi } from "./artifacts";
import type { LibrariesApi } from "./libraries";
import type { PrefsApi } from "./prefs";
import type { ResearchApi } from "./research";
import type { ResultsApi } from "./results";
import type { RunsApi } from "./runs";
import type { SearchesApi } from "./searches";
import type { SessionApi } from "./session";

export * from "./account";
export * from "./artifacts";
export * from "./errors";
export * from "./libraries";
export * from "./prefs";
export * from "./research";
export * from "./results";
export * from "./runs";
export * from "./searches";
export * from "./session";

/** Everything the UI can reach. Pages import hooks; hooks import the factory;
 * the factory returns one of these. */
export interface DataSources {
  session: SessionApi;
  libraries: LibrariesApi;
  searches: SearchesApi;
  results: ResultsApi;
  runs: RunsApi;
  research: ResearchApi;
  artifacts: ArtifactsApi;
  account: AccountApi;
  prefs: PrefsApi;
}
