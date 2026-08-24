import { describe, expect, it } from "vitest";
import { DataError } from "../../contracts/errors";
import {
  MockEngine,
  PINS_STORAGE_KEY,
  memoryStore,
  mulberry32,
} from "../engine";

describe("mulberry32", () => {
  it("is deterministic for a given seed", () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("differs across seeds", () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });
});

describe("MockEngine storage", () => {
  it("prefixes keys with fiq-mock- except the pins key", () => {
    const storage = memoryStore();
    const engine = new MockEngine({ storage, latency: 0 });
    engine.writeJson("bookmarks", { a: 1 });
    engine.writeJson(PINS_STORAGE_KEY, { libs: [], searches: [] });
    expect(storage.keys().sort()).toEqual(["fiq-mock-bookmarks", "fiq-pins"]);
  });

  it("round-trips JSON and returns null for corrupt values", () => {
    const storage = memoryStore();
    const engine = new MockEngine({ storage, latency: 0 });
    engine.writeJson("thing", { x: [1, 2] });
    expect(engine.readJson("thing")).toEqual({ x: [1, 2] });
    storage.set("fiq-mock-broken", "{not json");
    expect(engine.readJson("broken")).toBeNull();
  });

  it("clearPersisted removes only mock-owned keys", () => {
    const storage = memoryStore();
    storage.set("unrelated", "keep");
    const engine = new MockEngine({ storage, latency: 0 });
    engine.writeJson("bookmarks", {});
    engine.writeJson(PINS_STORAGE_KEY, {});
    engine.clearPersisted();
    expect(storage.keys()).toEqual(["unrelated"]);
  });
});

describe("MockEngine scenarios", () => {
  it("defaults to the default scenario off-browser", () => {
    expect(new MockEngine({ storage: memoryStore(), latency: 0 }).scenario).toBe(
      "default"
    );
  });

  it("touch throws a retryable network DataError in the error scenario", async () => {
    const engine = new MockEngine({
      scenario: "error",
      storage: memoryStore(),
      latency: 0,
    });
    const err = await engine.touch().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(DataError);
    expect((err as DataError).kind).toBe("network");
    expect((err as DataError).retryable).toBe(true);
  });
});
