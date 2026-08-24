import { describe, expect, it } from "vitest";
import { memoryStore } from "../engine";
import { testSources } from "./fixture";

describe("PrefsApi", () => {
  it("returns seeded pins until the user writes their own", async () => {
    const { api } = testSources();
    expect(await api.prefs.getPins()).toEqual({ libs: ["lib-a"], searches: ["s-1"] });
  });

  it("stores pins under the prototype's fiq-pins key", async () => {
    const storage = memoryStore();
    const { api } = testSources({ storage });
    await api.prefs.setPins({ libs: [], searches: ["s-2"] });
    expect(storage.keys()).toContain("fiq-pins");
    expect(await api.prefs.getPins()).toEqual({ libs: [], searches: ["s-2"] });
  });

  it("defaults prefs to pinned-only ON and merges patches", async () => {
    const { api } = testSources();
    expect(await api.prefs.getPrefs()).toEqual({
      pinnedOnly: true,
      railCollapsed: false,
    });
    await api.prefs.setPrefs({ railCollapsed: true });
    expect(await api.prefs.getPrefs()).toEqual({
      pinnedOnly: true,
      railCollapsed: true,
    });
  });

  it("session reflects entitlement and access scenarios", async () => {
    const gated = testSources({ engine: { scenario: "no-entitlement" } });
    const session = await gated.api.session.getSession();
    expect(session.entitlements).toEqual(["research_agent"]);

    const suspended = testSources({ engine: { scenario: "suspended" } });
    expect((await suspended.api.session.getSession()).status).toBe("suspended");
  });
});
