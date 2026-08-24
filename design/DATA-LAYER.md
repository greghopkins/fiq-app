# DATA-LAYER.md — pluggable data access layer

## Principles
1. **Contracts first, target-API shaped.** Interfaces implement the CONSOLIDATED shapes in API-CHANGES.md (#1 embedded creators, #2 summary, #3 aggregated results, #6 split patent detail) — not today's fragmented endpoints. The mock is therefore an **executable spec** for the backend; the future HTTP impl absorbs any legacy shimming. Pages never change.
2. **One import rule.** UI imports hooks; hooks import the factory; only `lib/data/http` may `fetch`; only `lib/data/mock` + the prefs impl may touch `localStorage`.
3. **The mock is a feature** — deterministic, persistent, scenario-switchable, demo-grade.

## Layout
```
lib/data/
  contracts/        types + interfaces + zod schemas (one file per domain, index.ts exports DataSources)
  mock/             engine.ts (latency, scenario, persistence) · seed/ (hydrofoil dataset) · one impl per domain
  http/             (later) one impl per domain · sse.ts · shims for any legacy shapes
  factory.ts        getData(): DataSources — env DATA_SOURCE=mock|http, per-domain override (e.g. DATA_SOURCE_RESEARCH=mock)
hooks/              useSWR wrappers + mutations; useRunEvents (subscription)
```

## Contracts (sketch — signatures are the spec, field lists in API-CHANGES.md)
```ts
interface SessionApi {                                    // mock: scenario-driven
  getSession(): Promise<Session>                          // user, org, plan, roles, entitlements[]
}
interface LibrariesApi {                                  // #1: stats + creator embedded
  list(q?: { query?: string; includeArchived?: boolean }): Promise<LibraryRow[]>
  summary(libId: string): Promise<LibrarySummary>         // #2: rail/tab counts, per-search result counts
  create(input: LibraryInput): Promise<LibraryRow>
  update(id: string, patch: Partial<LibraryInput>): Promise<LibraryRow>
  setDefault(id: string): Promise<void>
  archive(id: string, on: boolean): Promise<void>
  delete(id: string): Promise<void>
}
interface SearchesApi {
  listByLibrary(libId: string): Promise<SearchRow[]>
  create(input: SearchInput): Promise<SearchRow>          // discriminated union: utility | design | portfolio (#3 note)
  refresh(id: string): Promise<RunHandle>
  archive(id: string, on: boolean): Promise<void>
  delete(id: string): Promise<void>
}
interface ResultsApi {                                    // #3: one consolidated payload
  getResults(searchId: string, q: ResultsQuery): Promise<{ rows: ResultRow[]; aggregates: Aggregates; clustering: ClusteringMeta }>
  getPatentOverview(ucid: string): Promise<PatentOverview>          // #6 eager
  getPatentSection(ucid: string, s: 'claims'|'description'|'family'|'citations'): Promise<PatentSection>  // #6 lazy
  resolve(searchId: string, patentId: string): Promise<ResultRow>   // #6: citation → row context
  toggleBookmark(searchId: string, ucid: string): Promise<void>
  exportExcel(searchId: string, q: ResultsQuery): Promise<Blob>     // deferred parity
}
interface RunsApi {                                       // #4: push, not poll
  subscribeRun(searchId: string, cb: (e: RunEvent) => void): () => void        // stage, pct, candidateCount, elapsed
  subscribeArtifactProcessing(libId: string, cb: (e: ArtifactEvent) => void): () => void
}
interface ResearchApi {
  listThreads(scope: { libId: string; searchId?: string }): Promise<ThreadRow[]>
  getThread(id: string): Promise<Thread>
  createThread(scope: ThreadScope): Promise<ThreadRow>
  sendMessage(threadId: string, text: string, onToken: (t: string) => void): Promise<Message>  // citations resolved via ResultsApi.resolve
  rename(id: string, name: string): Promise<void>
  delete(id: string): Promise<void>
}
interface ArtifactsApi {
  list(libId: string): Promise<ArtifactRow[]>             // artifacts + bookmarks, typed union
  upload(libId: string, files: FileMeta[]): Promise<ArtifactRow[]>
  delete(id: string): Promise<void>
}
interface AccountApi { overview(): Promise<AccountOverview> }      // #8 — deferred page, contract now
interface PrefsApi {                                      // #11 — localStorage v1, HTTP later
  getPins(): Promise<Pins>; setPins(p: Pins): Promise<void>        // {libs[], searches[]}
  getPrefs(): Promise<Prefs>; setPrefs(p: Partial<Prefs>): Promise<void>  // pinnedOnly (default TRUE), railCollapsed
}
```
All inputs/outputs validated with Zod at the boundary (schemas in `contracts/`); errors surface as a typed `DataError { kind: 'network'|'forbidden'|'notFound'|'validation'; retryable: boolean }`.

## SWR conventions
- Keys: `['libraries', q]`, `['summary', libId]`, `['results', searchId, hash(filters+sort+page)]`, `['patent', ucid]`, `['patent', ucid, section]`, `['threads', libId]`, `['pins']`. Stable-serialize params; never inline objects.
- Reads: `useSWR(key, () => getData().domain.method(...))` wrapped in `hooks/use*.ts`; components never build keys by hand.
- Mutations: hook-exposed functions call the contract then `mutate` the affected keys. **Optimistic** for pins, bookmarks, thread rename (rollback on `DataError`). Pins broadcast a `fiq-pins-changed` event for the rails (same seam the prototypes use).
- Subscriptions live OUTSIDE SWR: `useRunEvents(searchId)` manages the unsubscribe, feeds local state, and on `complete` calls `mutate(['results', searchId, *])`.
- RSC: launch is client-fetch after the static shell (Cache Components make the shell instant). If we later prefetch on the server, hydrate via `SWRConfig fallback` — keys are already impl-agnostic.

## Mock engine
- **Seed**: deterministic hydrofoil dataset lifted from the prototypes (libraries incl. 20-search Hydrofoil Drive Systems, results rows, aggregates, clusters, threads, artifacts). One module; no `Math.random()` at module scope — seeded RNG so screenshots are reproducible.
- **Latency**: 150–450 ms jitter per call (0 in tests, `?latency=0` for demos).
- **Persistence**: user-authored state ONLY (pins, bookmarks, threads, uploads, prefs) in `localStorage` under `fiq-mock-*`; seed data itself is immutable. Reset via `?scenario=reset`.
- **Scenarios** (query param read once by the engine, honored per domain): `first-run` (0 libraries) · `empty` (library w/o searches) · `no-entitlement` (session lacks search claims) · `ungrounded` (research: no results/bookmarks/artifacts) · `running` (captive run in progress) · `error` (retryable DataErrors) · `noaccess` / `suspended` (session gates). These map 1:1 to the prototype URL params.
- **Run simulator**: staged timers matching the captive-run choreography (parse → embed → scan → score → group), emitting pct + live candidate counts; completion swaps the seeded result set in.
- **Streaming**: `sendMessage` emits tokens on a timer with citation markers the UI resolves through `ResultsApi.resolve`.

## Hook → contract → future endpoint map
| Hook | Contract call | Mock behavior | Future endpoint (API-CHANGES) |
| --- | --- | --- | --- |
| useLibraries(q) | LibrariesApi.list | seed + persisted edits | #1 GET /pils?include=stats,creators |
| useLibrarySummary(id) | LibrariesApi.summary | derived counts | #2 GET /pils/{id}/summary |
| useResults(id, q) | ResultsApi.getResults | seed rows + computed aggregates | #3 consolidated GET |
| usePatent(ucid[, section]) | getPatentOverview / getPatentSection | seed detail, lazy sections | #6 split GETs |
| useRunEvents(id) | RunsApi.subscribeRun | staged timers | #4 SSE |
| useThreads / useThread | ResearchApi.* | seed + persisted, token timer | #10-adjacent (chat_service as-is) |
| useArtifacts(libId) | ArtifactsApi.list | seed + persisted uploads | pil_service as-is |
| usePins / usePrefs | PrefsApi.* | localStorage | #11 /users/me/pins |
| useSession() | SessionApi.getSession | scenario-driven claims | WorkOS port |
| useAccountOverview() | AccountApi.overview | static seed | #8 GET /account/overview |

## Later: the HTTP implementation
One impl per domain in `lib/data/http/` mirroring the mock; SSE via `EventSource` in `sse.ts`; Zod-parse every response. Port verbatim from `fiq-frontend` when wiring real auth/billing: WorkOS authkit setup + session checks → `proxy.ts`; same-origin proxy rules (AGENTS.md constraint) → `proxy.ts`; `@fiq/client` shapes → reference for shims where the backend hasn't adopted API-CHANGES yet; Stripe flows → behind `AccountApi`. Nothing else crosses over — **logic yes, UI never**.
