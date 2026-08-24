# FIQ App Build Plan

Build the FluidityIQ redesign as a new Next.js 16 app in this repo, on mock data behind a
pluggable data-access layer (DAL), delivered as 11 milestone PRs (scaffold → DAL → shell →
screens → hardening), each gated on pixel parity with the `.dc.html` prototypes.

## Progress

- [x] M0 — Scaffold + spec vault
- [x] M1 — DAL + mock engine
- [ ] M2 — Shell (rail, top bar, ⌘K, account menu)
- [ ] M3 — Libraries home (fiq-01)
- [ ] M4 — Library workspace (fiq-02)
- [ ] M5 — Composer (fiq-03)
- [ ] M6 — Results: utility (fiq-04)
- [ ] M7 — Results: design + portfolio (fiq-05, fiq-10)
- [ ] M8 — Research (fiq-06)
- [ ] M9 — Edge pages + deferred stubs (fiq-12)
- [ ] M10 — Hardening

## Context

- Greenfield build in `fiq-app`. The spec is the Claude Design build package, vaulted into
  `design/` (M0): `README.md` (mission, stack, milestones), `DESIGN-SPEC.md`
  (visual/interaction spec), `DATA-LAYER.md` (DAL contracts + mock engine), `API-CHANGES.md`
  (target API the mock implements), `NOTES.md` (legacy reference), 20 `.dc.html` prototypes
  (pixel truth), `assets/` (production logos), `screenshots/` (orientation only).
- Launch scope: core flows (libraries → search → results → research) on **mock data only**.
  Real backend, WorkOS, Stripe plug in later behind the DAL without touching pages.

## Decisions

- **App lives at the repo root** (`src/app`, `src/components`, …) — the package's repo-layout
  section assumes this and the repo is dedicated to the app.
- **Build package vaulted at `design/`** — prototypes are needed continuously for parity
  gates; `assets/` logos are production assets (copied into `public/`). Excluded from the
  Next build.
- **One PR per milestone** — tiny bootstrap commit on `main`, then M0–M10 as sequential PRs,
  each passing CI + the parity gate before merge.
- **Vitest** for mock-engine unit tests (added in M1).
- **Parity workflow**: serve `design/` with a static server so prototypes run with their
  `support.js` runtime; compare side-by-side with the dev app at 1440×900, then fluid check
  at 1680/1920.
- **`/design-language` reference page** (M0): faithful in-app recreation of
  `fiq-13-design-language.dc.html` — the standing parity target for tokens/type/color.
  `/` redirects there until the Libraries home lands in M3. Two global rendering choices
  fell out of its parity check: no `antialiased` on `<html>`, UA-default line-height on
  prototype-derived layouts (Tailwind preflight's 1.5 runs taller than the prototypes).
- **Branch-only workflow for now** — milestones land on stacked branches
  (`m0-scaffold` → `m1-dal` → …); PRs come later when the user asks (PR #1 was closed
  unmerged on request).
- **Seed = declared counts + user deltas** (M1): prototypes declare bigger numbers than the
  sample rows they ship (48 bookmarks vs 6 rows, 12 marked vs 2 flagged, 6 messages vs 4
  shipped). The declared number is truth; user actions move it by a delta
  (`store.bookmarkDelta`, `store.artifactCountDeltas`, `innovationCounts`). Corpus-level
  aggregates ship seeded per search (`aggregatesBySearch`); unseeded searches compute from
  rows. Contract deltas found while seeding: cluster groups carry `avgScore`+`color` (not
  bands), years aggregate stacks high/medium/low, `matchRationale` + `figureLabel` on
  patents/rows, declared totals on claims/citations sections, `sizeBytes` on artifacts.
- **Seed provenance**: verbatim from fiq-01/02/04/05/06/07/10 + RailTree + AccountMenu.
  Invented-where-silent (flagged in comments at the definition site): createdAt dates, the
  archived search row, non-hydrofoil artifact/bookmark splits, G05D treemap count, org name,
  design abstracts. Color conflicts resolved to RailTree (#2DD4BF sensors, #FBBF24 aquadyne).
- **Deferred to M6: strategy read model.** The results screens' strategy panel shows the
  search's stored input (verbatim invention description + "HF-3 invention disclosure.pdf"
  chip; design query image + emphasis + Locarno scope; portfolio "312 pasted · 296 resolved
  · 16 dupes/lapsed" + grouping + last-run). DATA-LAYER.md specifies no read-side strategy
  API — add `SearchesApi.getStrategy(id)` (read union mirroring `SearchInput` + resolution
  stats) when M6 builds the panel; source strings live in fiq-04/05/10 strategy `<aside>`s.

## Stack (pinned at scaffold)

Next.js ≥ 16.3 App Router (floor 16.2.6; React ships with Next, floor 19.2.4 — never pinned
independently) · Turbopack + React Compiler · Tailwind v4 CSS-first (`@theme` in
`globals.css`, no config file) · shadcn latest for behavior primitives, restyled to tokens ·
TanStack Table (no AG Grid) · SWR + Zod · TypeScript strict · lucide-react ·
Urbanist/Oswald/Source Code Pro via `next/font` · `proxy.ts` empty network seam.

## Architecture (the one structural rule)

```mermaid
flowchart LR
  pages[Pages and components] -->|import only| hooks[hooks/ SWR wrappers]
  hooks --> factory[lib/data/factory.ts]
  factory -->|DATA_SOURCE=mock| mock[lib/data/mock engine plus seed]
  factory -.->|DATA_SOURCE=http, later| http[lib/data/http]
  contracts[lib/data/contracts Zod plus interfaces] --- factory
  mock -->|owns| storage[(localStorage fiq-mock-*)]
```

Pages never `fetch`, never touch `localStorage`, never import an implementation — hooks only.
The mock is an executable spec for the backend team.

## Milestones (each = one PR + pixel-parity gate)

**M0 — Scaffold + spec vault.** `create-next-app` at repo root (TS, ESLint, App Router,
`src/`, Tailwind, `@/*`); copy build package → `design/`, logos → `public/`; fiq-13 /
DESIGN-SPEC §1 tokens verbatim into `@theme`; three fonts via `next/font`; `shadcn init` +
install sidebar/resizable/command/dropdown-menu/dialog/tooltip and restyle to tokens in one
theme pass; empty `proxy.ts`; GitHub Actions CI (typecheck, lint, build).

**M1 — DAL + mock engine** (spec: `design/DATA-LAYER.md`). `lib/data/contracts/` — Zod
schemas + interfaces for Session, Libraries, Searches, Results, Runs, Research, Artifacts,
Account, Prefs; typed `DataError`. `factory.ts` with `DATA_SOURCE` env + per-domain override.
Mock engine: deterministic seeded hydrofoil dataset lifted from prototypes, 150–450ms latency
jitter (`?latency=0`), `localStorage` persistence of user-authored state only, `?scenario=`
switch (`first-run`, `empty`, `no-entitlement`, `ungrounded`, `running`, `error`, `noaccess`,
`suspended`, `reset`), staged run simulator, token-streaming `sendMessage`. `hooks/` SWR
wrappers with stable keys, optimistic pins/bookmarks/rename, `useRunEvents` outside SWR.
Vitest unit tests on the mock.

**M2 — Shell** (spec: DESIGN-SPEC §3 + `RailTree/RailCollapsed/RailPinnedToggle/CommandK/`
`AccountMenu.dc.html`). 240px dark rail with RailTree (pins with FLIP reorder,
one-library/one-search accordion, show-all-N callout, gold-star default library, scroll
fades, pinned-only toggle default ON); collapsed 3rem context-scoped icon rail via shadcn
sidebar `collapsible="icon"` (well, real popovers); pull-tab toggle + ⌘/Ctrl+B; 56px top bar
(breadcrumb, avatar, no bell); ⌘K palette; account menu.

**M3 — Libraries home** (fiq-01): dense rows, filter-as-you-type, archived toggle, +
`?first-run` guided welcome.

**M4 — Library workspace** (fiq-02): tabs Searches / Innovation Library, + `view=empty`
composer teaser and `view=no-entitlement` gate.

**M5 — Composer** (fiq-03): one route, three search types (utility/design/portfolio
discriminated union), artifact attach, **no cost/metering UI**.

**M6 — Results: utility** (fiq-04, flagship): TanStack table (44px rows, 36px Oswald
headers, responsive column tiers via container ResizeObserver); Details/Analytics right
panels + Strategy left dock with self-clamping widths (24%/36% both-open, floors 240/340px,
drag-resize); keyboard map (J/K ↑/↓ Enter Space B R A S Esc) with hints bar; analytics ⇄
chips ⇄ rows through one `columnFilters` source of truth; groups-as-filters; captive run
experience on `?running` streamed from the run simulator.

**M7 — Results: design + portfolio** (fiq-05, fiq-10): image grid with density toggle +
client-side emphasis re-rank; portfolio scope panel, coherence clustering, no comparison
column.

**M8 — Research** (fiq-06): threads, streaming mock answers with citation chips resolving
into the Details panel, `?ungrounded` gate, starter questions.

**M9 — Edge + deferred stubs** (fiq-12): no-access/suspended gates wired to session
scenarios; patent popout window synced via BroadcastChannel; account page with overview card
(AccountApi mock); admin/onboarding routes stubbed behind gates.

**M10 — Hardening**: full scenario-matrix pass, keyboard audit, parity re-check of every
screen at 1440/1680/1920, per-milestone README notes for the backend team.

## Definition of done (every milestone)

Prototype and app side-by-side at 1440×900: visually indistinguishable in default, hover,
panels open/drag-resized, empty/gated scenario, running scenario, collapsed rail. Allowed
deviations only: real-data variance, RSC/Suspense skeletons, OS scrollbars, focus rings.
CI green.

## Non-goals (deferred, contracts exist)

Real HTTP data layer · WorkOS auth + Stripe billing (later, behind `SessionApi`/`AccountApi`
in `proxy.ts`) · full account center, admin console, onboarding wizard · Excel export ·
sharing deep-link service · the NOTES.md "v2 workflows" vision · any metered-billing UI
(explicitly dropped).
