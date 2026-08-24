import type { AccountApi } from "../../contracts";
import type { MockEngine } from "../engine";
import type { MockStore } from "../store";

export function createAccountApi(engine: MockEngine, store: MockStore): AccountApi {
  return {
    async overview() {
      await engine.touch();
      return structuredClone(store.seed.accountOverview);
    },
  };
}
