import type { Session, SessionApi } from "../../contracts";
import { sessionSchema } from "../../contracts";
import type { MockEngine } from "../engine";
import type { MockStore } from "../store";

const SEARCH_ENTITLEMENTS = new Set([
  "utility_patent_search",
  "design_patent_search",
  "portfolio_search",
]);

export function createSessionApi(engine: MockEngine, store: MockStore): SessionApi {
  return {
    async getSession(): Promise<Session> {
      await engine.touch();
      const session = structuredClone(store.seed.session);
      switch (engine.scenario) {
        case "no-entitlement":
          session.entitlements = session.entitlements.filter(
            (e) => !SEARCH_ENTITLEMENTS.has(e)
          );
          break;
        case "noaccess":
          session.status = "noaccess";
          break;
        case "suspended":
          session.status = "suspended";
          break;
        default:
          break;
      }
      return sessionSchema.parse(session);
    },
  };
}
