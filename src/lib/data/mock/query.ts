import type {
  Aggregates,
  ResultRow,
  ResultsQuery,
} from "../contracts";

/** Filters (not paging) applied — the universe charts and chips describe. */
export function filterRows(rows: ResultRow[], q: ResultsQuery): ResultRow[] {
  const kw = q.keyword.trim().toLowerCase();
  const f = q.filters;
  return rows.filter((r) => {
    if (kw) {
      const hay = `${r.ucid} ${r.title} ${r.assignee}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    if (f.assignees.length > 0 && !f.assignees.includes(r.assignee)) return false;
    if (f.jurisdictions.length > 0 && !f.jurisdictions.includes(r.jurisdiction))
      return false;
    if (f.years.length > 0) {
      const year = Number(r.priorityDate.slice(0, 4));
      if (!f.years.includes(year)) return false;
    }
    if (f.groupIds.length > 0 && (r.groupId === null || !f.groupIds.includes(r.groupId)))
      return false;
    if (f.ipc.length > 0 && !r.ipc.some((c) => f.ipc.includes(c))) return false;
    if (f.bookmarkedOnly && !r.bookmarked) return false;
    return true;
  });
}

export function sortRows(rows: ResultRow[], sort: ResultsQuery["sort"]): ResultRow[] {
  if (!sort) return [...rows].sort((a, b) => a.rank - b.rank);
  const dir = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    switch (sort.field) {
      case "rank":
        return (a.rank - b.rank) * dir;
      case "similarity":
        return (a.similarity - b.similarity) * dir;
      case "priorityDate":
        return a.priorityDate.localeCompare(b.priorityDate) * dir;
      case "assignee":
        return a.assignee.localeCompare(b.assignee) * dir;
      case "title":
        return a.title.localeCompare(b.title) * dir;
      default: {
        const exhaustive: never = sort.field;
        return exhaustive;
      }
    }
  });
}

export function pageRows(rows: ResultRow[], page: ResultsQuery["page"]): ResultRow[] {
  const start = page.index * page.size;
  return rows.slice(start, start + page.size);
}

function countBy<T>(
  rows: ResultRow[],
  pick: (r: ResultRow) => T[] | T
): Map<T, number> {
  const map = new Map<T, number>();
  for (const row of rows) {
    const picked = pick(row);
    for (const v of Array.isArray(picked) ? picked : [picked]) {
      map.set(v, (map.get(v) ?? 0) + 1);
    }
  }
  return map;
}

/** Relevance bands used by the stacked years chart (fiq-04 thresholds). */
function band(similarity: number): "high" | "medium" | "low" {
  if (similarity >= 85) return "high";
  if (similarity >= 60) return "medium";
  return "low";
}

/**
 * Fallback aggregates computed from rows (API-CHANGES #3). Seeded searches
 * ship corpus-level aggregates instead — this covers unseeded ones.
 */
export function computeAggregates(rows: ResultRow[]): Aggregates {
  const desc = <T>(m: Map<T, number>) =>
    [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));

  const years = new Map<number, { high: number; medium: number; low: number }>();
  for (const row of rows) {
    const year = Number(row.priorityDate.slice(0, 4));
    const bands = years.get(year) ?? { high: 0, medium: 0, low: 0 };
    bands[band(row.similarity)] += 1;
    years.set(year, bands);
  }

  return {
    assignees: desc(countBy(rows, (r) => r.assignee)).map(([name, count]) => ({
      name,
      count,
    })),
    jurisdictions: desc(countBy(rows, (r) => r.jurisdiction)).map(([code, count]) => ({
      code,
      count,
    })),
    years: [...years.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([year, bands]) => ({ year, ...bands })),
    ipc: desc(countBy(rows, (r) => r.ipc)).map(([code, count]) => ({ code, count })),
  };
}
