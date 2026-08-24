import { DataError } from "../contracts/errors";

/** DATA-LAYER §Mock — one query param drives every demo state. */
export const SCENARIOS = [
  "default",
  "first-run",
  "empty",
  "no-entitlement",
  "ungrounded",
  "running",
  "error",
  "noaccess",
  "suspended",
] as const;
export type Scenario = (typeof SCENARIOS)[number];

const STORAGE_PREFIX = "fiq-mock-";
/** Pins live under the exact key the prototypes use (API-CHANGES #11). */
export const PINS_STORAGE_KEY = "fiq-pins";

export interface KeyValueStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): string[];
}

export function memoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    get: (k) => map.get(k) ?? null,
    set: (k, v) => void map.set(k, v),
    remove: (k) => void map.delete(k),
    keys: () => [...map.keys()],
  };
}

function browserStore(ls: Storage): KeyValueStore {
  return {
    get: (k) => ls.getItem(k),
    set: (k, v) => ls.setItem(k, v),
    remove: (k) => ls.removeItem(k),
    keys: () => Object.keys(ls),
  };
}

/** Small, fast, deterministic PRNG — good enough for latency jitter. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface EngineOptions {
  scenario?: Scenario;
  /** [min,max] ms; 0 disables. Defaults: 0 in tests, ?latency=0 override. */
  latency?: [number, number] | 0;
  storage?: KeyValueStore;
  now?: () => number;
  /** Multiplies run/stream timer durations (tests use tiny values). */
  timeScale?: number;
}

function readUrlParams(): URLSearchParams | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search);
}

function isScenario(v: string | null): v is Scenario {
  return v !== null && (SCENARIOS as readonly string[]).includes(v);
}

export class MockEngine {
  readonly scenario: Scenario;
  readonly timeScale: number;
  private readonly latencyRange: [number, number] | 0;
  private readonly rng: () => number;
  private readonly storage: KeyValueStore;
  private readonly clock: () => number;

  constructor(opts: EngineOptions = {}) {
    const params = readUrlParams();

    this.storage =
      opts.storage ??
      (typeof window === "undefined" ? memoryStore() : browserStore(window.localStorage));

    /* ?scenario=reset clears persisted mock state, then behaves as default. */
    const urlScenario = params?.get("scenario") ?? null;
    if (urlScenario === "reset") this.clearPersisted();
    this.scenario =
      opts.scenario ?? (isScenario(urlScenario) ? urlScenario : "default");

    const urlLatency = params?.get("latency");
    this.latencyRange =
      opts.latency !== undefined
        ? opts.latency
        : urlLatency === "0" || process.env.NODE_ENV === "test"
          ? 0
          : [150, 450];

    this.rng = mulberry32(0x501f1a0);
    this.clock = opts.now ?? Date.now;
    this.timeScale = opts.timeScale ?? 1;
  }

  /** Simulated network latency with jitter. */
  async delay(): Promise<void> {
    if (this.latencyRange === 0) return;
    const [min, max] = this.latencyRange;
    const ms = min + this.rng() * (max - min);
    await new Promise((r) => setTimeout(r, ms));
  }

  /** Every mock endpoint calls this: latency, then scenario-driven failure. */
  async touch(): Promise<void> {
    await this.delay();
    if (this.scenario === "error") {
      throw new DataError("network", "Simulated network failure (scenario=error)", {
        retryable: true,
      });
    }
  }

  nowIso(): string {
    return new Date(this.clock()).toISOString();
  }

  nowMs(): number {
    return this.clock();
  }

  /* ------------------------------------------------------------------ *
   * Persistence — user-authored state only (bookmarks, threads, uploads,
   * prefs under fiq-mock-*; pins under the prototype's fiq-pins key).
   * ------------------------------------------------------------------ */

  readJson<T>(key: string): T | null {
    const raw = this.storage.get(this.qualify(key));
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  writeJson(key: string, value: unknown): void {
    this.storage.set(this.qualify(key), JSON.stringify(value));
  }

  removeKey(key: string): void {
    this.storage.remove(this.qualify(key));
  }

  clearPersisted(): void {
    for (const k of this.storage.keys()) {
      if (k.startsWith(STORAGE_PREFIX) || k === PINS_STORAGE_KEY) {
        this.storage.remove(k);
      }
    }
  }

  /** Browser CustomEvent seam (e.g. fiq-pins-changed); no-op on the server. */
  emit(eventName: string): void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent(eventName));
  }

  private qualify(key: string): string {
    return key === PINS_STORAGE_KEY ? key : `${STORAGE_PREFIX}${key}`;
  }
}
