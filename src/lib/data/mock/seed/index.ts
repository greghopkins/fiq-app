import type { SeedData } from "./types";
import { artifacts } from "./artifacts";
import { innovationCounts, libraries } from "./libraries";
import { patents, patentSections } from "./patents";
import { cannedReplies, threads } from "./research";
import {
  aggregatesBySearch,
  clusteringBySearch,
  resultsBySearch,
} from "./results";
import { searches } from "./searches";
import { accountOverview, defaultPins, session } from "./session";

/**
 * The hydrofoil dataset, lifted verbatim from the design prototypes:
 * fiq-01 (libraries), RailTree (catalog + colors), fiq-02 (searches + docs),
 * fiq-04/05/10 (results), fiq-06 (threads), fiq-07 (account), AccountMenu
 * (identity). Where prototypes disagree or omit values, the choice is noted
 * at the definition site.
 */
export const hydrofoilSeed: SeedData = {
  session,
  accountOverview,
  libraries,
  searches,
  resultsBySearch,
  aggregatesBySearch,
  clusteringBySearch,
  patents,
  patentSections,
  threads,
  artifacts,
  innovationCounts,
  defaultPins,
  cannedReplies,
  /* ?scenario=running holds the flagship search captive (DESIGN-SPEC §6). */
  runningScenarioSearchId: "srch-hf-01",
};
