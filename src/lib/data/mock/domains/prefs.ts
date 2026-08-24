import type { Pins, Prefs, PrefsApi } from "../../contracts";
import { PINS_CHANGED_EVENT, pinsSchema, prefsSchema } from "../../contracts";
import type { MockEngine } from "../engine";
import { PINS_STORAGE_KEY } from "../engine";
import type { MockStore } from "../store";
import { parseOrThrow } from "../validate";

const PREFS_KEY = "prefs";
const DEFAULT_PREFS: Prefs = { pinnedOnly: true, railCollapsed: false };

export function createPrefsApi(engine: MockEngine, store: MockStore): PrefsApi {
  return {
    async getPins(): Promise<Pins> {
      await engine.touch();
      const raw = engine.readJson<Pins>(PINS_STORAGE_KEY);
      if (raw === null) return structuredClone(store.seed.defaultPins);
      const parsed = pinsSchema.safeParse(raw);
      return parsed.success ? parsed.data : structuredClone(store.seed.defaultPins);
    },

    async setPins(p) {
      await engine.touch();
      const parsed = parseOrThrow(pinsSchema, p, "pins");
      engine.writeJson(PINS_STORAGE_KEY, parsed);
      engine.emit(PINS_CHANGED_EVENT);
    },

    async getPrefs(): Promise<Prefs> {
      await engine.touch();
      const raw = engine.readJson<Prefs>(PREFS_KEY);
      if (raw === null) return { ...DEFAULT_PREFS };
      const parsed = prefsSchema.safeParse(raw);
      return parsed.success ? parsed.data : { ...DEFAULT_PREFS };
    },

    async setPrefs(patch) {
      await engine.touch();
      const current =
        engine.readJson<Prefs>(PREFS_KEY) ?? structuredClone(DEFAULT_PREFS);
      const next = parseOrThrow(prefsSchema, { ...current, ...patch }, "prefs");
      engine.writeJson(PREFS_KEY, next);
    },
  };
}
