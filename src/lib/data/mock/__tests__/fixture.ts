import type { DataSources } from "../../contracts";
import { createMockDataSources } from "../index";
import {
  MockEngine,
  memoryStore,
  type EngineOptions,
  type KeyValueStore,
} from "../engine";
import type { SeedData } from "../seed/types";

/** Compact, self-consistent dataset — tests never depend on the app seed. */
export function fixtureSeed(): SeedData {
  return {
    session: {
      user: { id: "u1", displayName: "Test User", email: "t@example.com", initials: "TU" },
      org: { id: "o1", name: "Test Org" },
      plan: "Professional",
      roles: ["member"],
      entitlements: [
        "utility_patent_search",
        "design_patent_search",
        "portfolio_search",
        "research_agent",
      ],
      status: "active",
      notifications: [{ id: "n1", text: "Run finished", read: false, at: "2026-08-01T00:00:00Z" }],
    },
    accountOverview: {
      plan: "Professional",
      seats: { used: 2, limit: 5 },
      usageByCapability: [{ capability: "utility_patent_search", label: "Utility", used: 12 }],
      billingAttention: false,
      invoicesPreview: [{ id: "inv1", date: "2026-07-01", amount: "$500", status: "Paid" }],
    },
    libraries: [
      {
        id: "lib-a",
        name: "Alpha",
        details: "Primary library",
        color: "#46C0EC",
        isDefault: true,
        isArchived: false,
        createdBy: { id: "u1", displayName: "Test User" },
        collaboratorCount: 2,
        searchCount: 2,
        artifactAndBookmarkCount: 2,
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-06-01T00:00:00Z",
      },
      {
        id: "lib-b",
        name: "Beta",
        details: "Archived library",
        color: "#8B5CF6",
        isDefault: false,
        isArchived: true,
        createdBy: { id: "u2", displayName: "Other User" },
        collaboratorCount: 1,
        searchCount: 0,
        artifactAndBookmarkCount: 0,
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2025-06-01T00:00:00Z",
      },
    ],
    searches: [
      {
        id: "s-1",
        libId: "lib-a",
        name: "Foil actuation",
        type: "utility",
        description: "Actuated hydrofoil control",
        resultCount: 3,
        bookmarkCount: 1,
        createdAt: "2026-02-01T00:00:00Z",
        lastRunAt: "2026-06-01T00:00:00Z",
        isArchived: false,
        status: "ready",
        queryImageUrl: null,
        seedPatentIds: [],
      },
      {
        id: "s-2",
        libId: "lib-a",
        name: "Hull shapes",
        type: "design",
        description: null,
        resultCount: 0,
        bookmarkCount: 0,
        createdAt: "2026-03-01T00:00:00Z",
        lastRunAt: null,
        isArchived: false,
        status: "ready",
        queryImageUrl: "/img/query.png",
        seedPatentIds: [],
      },
    ],
    resultsBySearch: {
      "s-1": [
        {
          ucid: "US-11111111-B2",
          rank: 1,
          title: "Hydrofoil control system",
          assignee: "Acme Marine",
          priorityDate: "2021-03-01",
          filedDate: "2021-09-01",
          jurisdiction: "US",
          ipc: ["B63B1/24"],
          publicationType: "grant",
          legalStatus: "Active",
          similarity: 92,
          groupId: "g1",
          groupName: "Actuation",
          bookmarked: true,
          thumbnailUrl: null,
          figureLabel: null,
          comparison: { alike: "Active foil trim", differs: "No ride-height sensor" },
        },
        {
          ucid: "US-22222222-A1",
          rank: 2,
          title: "Marine lifting surface",
          assignee: "Blue Hull",
          priorityDate: "2019-05-01",
          filedDate: null,
          jurisdiction: "EP",
          ipc: ["B63B1/28"],
          publicationType: "application",
          legalStatus: "Pending",
          similarity: 61,
          groupId: "g2",
          groupName: "Structures",
          bookmarked: false,
          thumbnailUrl: null,
          figureLabel: null,
          comparison: null,
        },
        {
          ucid: "WO-33333333-A1",
          rank: 3,
          title: "Foil pitch mechanism",
          assignee: "Acme Marine",
          priorityDate: "2021-11-01",
          filedDate: null,
          jurisdiction: "WO",
          ipc: ["B63B1/24", "B63B1/30"],
          publicationType: "application",
          legalStatus: "Pending",
          similarity: 44,
          groupId: "g1",
          groupName: "Actuation",
          bookmarked: false,
          thumbnailUrl: null,
          figureLabel: null,
          comparison: null,
        },
      ],
    },
    aggregatesBySearch: {},
    clusteringBySearch: {
      "s-1": {
        status: "complete",
        groupCount: 2,
        ungroupedCount: 0,
        groups: [
          { id: "g1", name: "Actuation", description: "Foil actuation", count: 2, avgScore: 68, color: "#46C0EC" },
          { id: "g2", name: "Structures", description: "Hull structures", count: 1, avgScore: 61, color: "#8B5CF6" },
        ],
      },
    },
    patents: {
      "US-11111111-B2": {
        ucid: "US-11111111-B2",
        title: "Hydrofoil control system",
        abstract: "A control system for hydrofoils. The system adjusts foil pitch.",
        assignee: "Acme Marine",
        priorityDate: "2021-03-01",
        filedDate: "2021-09-01",
        publishedDate: "2023-01-01",
        jurisdiction: "US",
        publicationType: "grant",
        legalStatus: "Active",
        ipc: ["B63B1/24"],
        groupId: "g1",
        groupName: "Actuation",
        similarity: 92,
        matchRationale: "Claims an actuated pitch mechanism like your invention.",
        comparison: { alike: "Active foil trim", differs: "No ride-height sensor" },
        drawings: [],
        externalUrl: null,
      },
    },
    patentSections: {
      "US-11111111-B2": [
        {
          ucid: "US-11111111-B2",
          section: "claims",
          claims: [{ number: 1, text: "A hydrofoil control system comprising a pitch actuator." }],
        },
      ],
    },
    threads: [
      {
        id: "t-1",
        libId: "lib-a",
        searchId: "s-1",
        name: "Actuation landscape",
        messageCount: 2,
        createdAt: "2026-05-01T00:00:00Z",
        updatedAt: "2026-05-02T00:00:00Z",
        messages: [
          { id: "m1", role: "user", text: "Who leads in actuation?", citations: [], createdAt: "2026-05-01T00:00:00Z" },
          { id: "m2", role: "assistant", text: "Acme Marine leads.", citations: [{ patentId: "US-11111111-B2" }], createdAt: "2026-05-02T00:00:00Z" },
        ],
      },
    ],
    artifacts: [
      {
        kind: "artifact",
        id: "art-1",
        libId: "lib-a",
        name: "spec.pdf",
        notes: "Original spec",
        fileType: "application/pdf",
        sizeBytes: 1048576,
        processingStatus: "processed",
        uploadedAt: "2026-04-01T00:00:00Z",
      },
      {
        kind: "bookmark",
        id: "bm-1",
        libId: "lib-a",
        ucid: "US-11111111-B2",
        title: "Hydrofoil control system",
        fromSearchId: "s-1",
        fromSearchName: "Foil actuation",
        bookmarkedAt: "2026-04-02T00:00:00Z",
      },
    ],
    innovationCounts: { "lib-a": { artifacts: 1, bookmarks: 1 } },
    defaultPins: { libs: ["lib-a"], searches: ["s-1"] },
    cannedReplies: [
      { text: "Acme Marine dominates actuation patents.", citations: [{ patentId: "US-11111111-B2" }] },
      { text: "Filings peaked in 2021 across the corpus.", citations: [] },
    ],
    runningScenarioSearchId: "s-1",
  };
}

export function testSources(opts?: {
  engine?: Partial<EngineOptions>;
  storage?: KeyValueStore;
  seed?: SeedData;
}): { api: DataSources; storage: KeyValueStore; engine: MockEngine } {
  const storage = opts?.storage ?? memoryStore();
  const engine = new MockEngine({
    scenario: "default",
    latency: 0,
    timeScale: 0,
    storage,
    ...opts?.engine,
  });
  const api = createMockDataSources({ engine, seed: opts?.seed ?? fixtureSeed() });
  return { api, storage, engine };
}
