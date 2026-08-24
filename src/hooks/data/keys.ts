/** Deterministic serialization so structurally-equal queries share SWR keys. */
export function stableStringify(value: unknown): string {
  return JSON.stringify(sortValue(value));
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return Object.fromEntries(entries.map(([k, v]) => [k, sortValue(v)]));
  }
  return value;
}

export type DataKey = readonly [domain: string, ...parts: string[]];

export function keyMatches(key: unknown, ...prefix: string[]): boolean {
  return (
    Array.isArray(key) && prefix.every((p, i) => key[i] === p)
  );
}
