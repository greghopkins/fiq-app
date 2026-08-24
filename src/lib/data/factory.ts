import type { DataSources } from "./contracts";
import { DataError } from "./contracts/errors";
import { createMockDataSources } from "./mock";

type SourceKind = "mock" | "http";

/* Per-domain overrides need static env references so Next can inline them
 * client-side (e.g. NEXT_PUBLIC_DATA_SOURCE_RESEARCH=http flips one domain). */
const DOMAIN_OVERRIDES: Partial<Record<keyof DataSources, string | undefined>> = {
  session: process.env.NEXT_PUBLIC_DATA_SOURCE_SESSION,
  libraries: process.env.NEXT_PUBLIC_DATA_SOURCE_LIBRARIES,
  searches: process.env.NEXT_PUBLIC_DATA_SOURCE_SEARCHES,
  results: process.env.NEXT_PUBLIC_DATA_SOURCE_RESULTS,
  runs: process.env.NEXT_PUBLIC_DATA_SOURCE_RUNS,
  research: process.env.NEXT_PUBLIC_DATA_SOURCE_RESEARCH,
  artifacts: process.env.NEXT_PUBLIC_DATA_SOURCE_ARTIFACTS,
  account: process.env.NEXT_PUBLIC_DATA_SOURCE_ACCOUNT,
  prefs: process.env.NEXT_PUBLIC_DATA_SOURCE_PREFS,
};

function kindFor(domain: keyof DataSources): SourceKind {
  const v = DOMAIN_OVERRIDES[domain] ?? process.env.NEXT_PUBLIC_DATA_SOURCE ?? "mock";
  if (v === "mock" || v === "http") return v;
  throw new DataError("validation", `Unknown data source "${v}" for ${domain}`);
}

let cached: DataSources | null = null;

/** The only way UI reaches data. Pages/components never import mock or http. */
export function getData(): DataSources {
  if (cached) return cached;

  const mock = createMockDataSources();
  const pick = <K extends keyof DataSources>(domain: K): DataSources[K] => {
    if (kindFor(domain) === "http") {
      /* lib/data/http lands with the backend integration (DATA-LAYER §Later). */
      throw new DataError(
        "validation",
        `HTTP data source for "${domain}" is not implemented yet`
      );
    }
    return mock[domain];
  };

  cached = {
    session: pick("session"),
    libraries: pick("libraries"),
    searches: pick("searches"),
    results: pick("results"),
    runs: pick("runs"),
    research: pick("research"),
    artifacts: pick("artifacts"),
    account: pick("account"),
    prefs: pick("prefs"),
  };
  return cached;
}

/** Test seam — lets Vitest rebuild sources with a fresh engine. */
export function resetDataForTests(): void {
  cached = null;
}
