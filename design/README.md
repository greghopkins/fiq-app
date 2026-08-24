# FluidityIQ — Greenfield App Build Package

## Mission
Implement the FluidityIQ redesign as a **complete, functional Next.js application** in a **new repository** — not a restyle of `fiq-frontend`. The app ships on a **mock data implementation** behind a pluggable data-access layer (DAL); the real backend plugs in later without touching pages. The `.dc.html` prototypes in this folder are the spec; the output must be **pixel-perfect** to them (gate below).

Reading order: this README → `DESIGN-SPEC.md` (visual + interaction spec) → `DATA-LAYER.md` (DAL contracts, SWR, mock engine) → `API-CHANGES.md` (target API the contracts implement) → prototypes as pixel truth. The old app (`legacy-*.dc.html`, `NOTES.md`) is reference-only for behavior parity.

## Stack (pin exact versions at scaffold time)
- **Next.js ≥ 16.3** — App Router only. Security floor: never below 16.2.6 (May 2026 advisory batch). React comes WITH Next (19.2.x; floor 19.2.4 for the React2Shell RSC serialization fixes) — do not pin React independently.
- **Turbopack** (default), **React Compiler enabled** (drop manual memoization), **`proxy.ts`** is the network seam — empty at launch (mock DAL = no backend traffic); the same-origin backend proxy and WorkOS session checks land there later.
- **Tailwind v4** — CSS-first: the fiq-13 token block lands as `@theme` custom properties in `globals.css`. No `tailwind.config.js`.
- **shadcn (latest)** for behavior primitives: sidebar (`collapsible="icon"`), resizable panels, command palette, dropdown-menu, dialog, tooltip. Restyled to our tokens — never their defaults.
- **TanStack Table** (headless) for all tables — no AG Grid in this build. Our exact metrics: 44px rows, 36px uppercase Oswald headers, responsive column tiers (DESIGN-SPEC).
- **SWR** on the DAL hooks; **Zod** validation at every contract boundary and (later) server action.
- TypeScript strict; ESLint; lucide-react icons (every menu item has one); Urbanist/Oswald/Source Code Pro via `next/font`.

Scaffold: `npx create-next-app@latest fiq-web --typescript --eslint --app --src-dir --import-alias "@/*"` (Tailwind v4 comes with the `--tailwind` default), then `shadcn init`, tokens, fonts, DAL skeleton.

## Repo layout
```
src/
  app/            routes (see DESIGN-SPEC §4 route table)
  components/     shell/ (rail, top-bar, pull-tab, command-k, account-menu)
                  results/ (table, panels, trays) · library/ · research/ · ui/ (shadcn)
  hooks/          useLibraries, useResults, useRunEvents, usePins, …  ← pages import ONLY these
  lib/data/       contracts/ · mock/ · http/ (later) · factory.ts     ← see DATA-LAYER.md
  lib/            formatters, constants, keyboard map
proxy.ts          reserved network seam (empty at launch)
```

## Non-negotiable working rules
1. **Source over screenshots.** Every visual value — hex, spacing, radius, shadow, easing, font size — is read from the `.dc.html` source. Screenshots orient; they are never the measurement.
2. **Tokens verbatim.** fiq-13 / DESIGN-SPEC §1 values into `@theme` at milestone 0; components consume tokens, never literals.
3. **Import rule.** Pages/components never import a DAL implementation, never call `fetch`, never touch `localStorage` (mock/prefs impls own it). Hooks only.
4. **shadcn is behavior, not look.** Override its radii/heights/shadows/colors to spec on install, in one theme pass.
5. **No metering UI.** Plans are not task-metered — no cost callouts anywhere.
6. **Scenario fidelity.** Every empty/gated/loading state in the prototypes is reachable via `?scenario=` (DATA-LAYER) and matches its prototype URL param: `first-run`, `view=empty`, `view=no-entitlement`, `ungrounded`, `running`, `noaccess`, `suspended`.
7. **A11y baseline:** focus-visible rings (brand blue), keyboard map per DESIGN-SPEC, aria labels on icon-only buttons, popovers/tooltips real elements.

## Pixel-parity gate (definition of done, every milestone)
Open the prototype and the app **side by side at 1440×900**. They must be visually indistinguishable in: default state · hover states · panels open/closed (drag-resized) · empty/gated scenario · running scenario · collapsed rail. Then diff at 1680 and 1920 (fluid behavior must match). Expected, correct deviations ONLY: real-data variance (layouts already clamp/ellipsize), RSC/Suspense skeletons, OS scrollbar metrics, focus-visible rings.

## Milestones (each = one PR, parity gate at each)
0. **Scaffold** — stack above, tokens, fonts, CI (typecheck/lint/build).
1. **DAL + mock engine** — contracts for all domains, factory, seed from prototype data, latency/jitter, localStorage persistence, scenario switch, run-event simulator. Unit tests on the mock. (DATA-LAYER.md is the spec.)
2. **Shell** — expanded rail (RailTree: pins, FLIP, accordion, scroll fades, pinned-only toggle default ON), collapsed rail (context-scoped, well, popovers), pull tab, 56px top bar, ⌘K, account menu. Spec: DESIGN-SPEC §3 + Rail*.dc.html.
3. **Libraries home** (fiq-01) + `first-run`.
4. **Library workspace** (fiq-02) + `view=empty`, `view=no-entitlement`.
5. **Composer** (fiq-03) — all three types, artifact attach.
6. **Results — utility** (fiq-04, flagship): TanStack table + column tiers, Details/Analytics/Strategy panels with clamps, keyboard map, groups-as-filters, captive run.
7. **Results — design + portfolio** (fiq-05, fiq-10): image grid + emphasis re-rank; portfolio scope panel, no comparison column.
8. **Research** (fiq-06) + `ungrounded`; streaming mock answers with citation chips → Details panel.
9. **Edge + deferred stubs** (fiq-12): no-access/suspended gates wired to session scenarios; patent popout window (BroadcastChannel); account page reachable with overview card (AccountApi mock); admin/onboarding routes stubbed behind gates.
10. **Hardening** — full scenario matrix pass, keyboard audit, parity re-check of every screen, README-per-milestone notes for the backend team.

## Launch scope & deferred parity
Launch = core flows (libraries → search → results → research) on mock data. Deferred (contracts exist, pages stubbed): account center, admin console, onboarding wizard, billing, Excel export, sharing deep-link service. WorkOS + Stripe port verbatim from `fiq-frontend` later behind `SessionApi`/`AccountApi` — old-repo reference paths listed in DATA-LAYER §Later.

## Files
`DESIGN-SPEC.md` (visual/interaction spec; greenfield preface inside) · `DATA-LAYER.md` (DAL spec) · `API-CHANGES.md` (target API; the mock implements it) · `NOTES.md` (legacy measurements) · prototypes `fiq-00…13`, shared `Rail*/CommandK/AccountMenu.dc.html`, `legacy-*.dc.html` · `screenshots/` (orientation only) · `support.js` + `assets/` (prototype runtime; logos in `assets/` ARE production assets).
