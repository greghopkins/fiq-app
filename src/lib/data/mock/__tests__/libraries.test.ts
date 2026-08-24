import { describe, expect, it } from "vitest";
import { DataError } from "../../contracts/errors";
import type { LibraryInput } from "../../contracts";
import { testSources } from "./fixture";

describe("LibrariesApi", () => {
  it("lists active libraries by default; archived on request", async () => {
    const { api } = testSources();
    expect((await api.libraries.list()).map((l) => l.id)).toEqual(["lib-a"]);
    expect(await api.libraries.list({ includeArchived: true })).toHaveLength(2);
  });

  it("filters by query text", async () => {
    const { api } = testSources();
    expect(await api.libraries.list({ query: "primary" })).toHaveLength(1);
    expect(await api.libraries.list({ query: "zebra" })).toHaveLength(0);
  });

  it("returns nothing under scenario=first-run", async () => {
    const { api } = testSources({ engine: { scenario: "first-run" } });
    expect(await api.libraries.list()).toEqual([]);
  });

  it("creates, sets default, archives, deletes", async () => {
    const { api } = testSources();
    const row = await api.libraries.create({ name: "Gamma", details: "New" });
    expect(row.id).toMatch(/^lib-usr-/);
    expect((await api.libraries.list()).map((l) => l.id)).toContain(row.id);

    await api.libraries.setDefault(row.id);
    const all = await api.libraries.list({ includeArchived: true });
    expect(all.find((l) => l.isDefault)?.id).toBe(row.id);

    await api.libraries.archive(row.id, true);
    expect((await api.libraries.list()).map((l) => l.id)).not.toContain(row.id);

    await api.libraries.delete(row.id);
    await expect(api.libraries.summary(row.id)).rejects.toMatchObject({
      kind: "notFound",
    });
  });

  it("rejects invalid input with a validation DataError", async () => {
    const { api } = testSources();
    const err = await api.libraries
      .create({ name: "" } as LibraryInput)
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(DataError);
    expect((err as DataError).kind).toBe("validation");
  });

  it("summary aggregates searches, artifacts, bookmarks, and threads", async () => {
    const { api } = testSources();
    const summary = await api.libraries.summary("lib-a");
    expect(summary.searches.map((s) => s.id)).toEqual(["s-1", "s-2"]);
    expect(summary.artifactCount).toBe(1);
    expect(summary.bookmarkCount).toBe(1);
    expect(summary.threadCounts).toEqual({ "s-1": 1 });
  });

  it("empty scenario hollows out the default library only", async () => {
    const { api } = testSources({ engine: { scenario: "empty" } });
    const summary = await api.libraries.summary("lib-a");
    expect(summary.searches).toEqual([]);
    expect(summary.artifactCount).toBe(0);
  });
});
