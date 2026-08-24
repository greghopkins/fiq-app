# fiq-app

The FluidityIQ redesign — a greenfield Next.js app built to pixel parity with the
Claude Design prototypes in [`design/`](design/). Ships on a mock data implementation
behind a pluggable data-access layer (DAL); the real backend plugs in later without
touching pages.

## Documents

- [`docs/PLAN.md`](docs/PLAN.md) — build plan, milestone progress, definition of done.
- [`design/README.md`](design/README.md) — the build package: mission, stack, working rules.
- [`design/DESIGN-SPEC.md`](design/DESIGN-SPEC.md) — visual + interaction spec.
- [`design/DATA-LAYER.md`](design/DATA-LAYER.md) — DAL contracts, SWR conventions, mock engine.
- [`design/API-CHANGES.md`](design/API-CHANGES.md) — target API the contracts implement.
- `design/*.dc.html` — the prototypes. **Source over screenshots**: every visual value
  is read from prototype source, never measured off images.

## Stack

Next.js 16 (App Router, Turbopack, React Compiler) · Tailwind v4 (CSS-first tokens in
`src/app/globals.css`) · shadcn primitives restyled to fiq tokens · TanStack Table ·
SWR + Zod · TypeScript strict · Urbanist / Oswald / Source Code Pro via `next/font`.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Scripts: `npm run typecheck` · `npm run lint` · `npm run build` (all three run in CI).

## Parity workflow

Prototypes are self-contained HTML + a `support.js` runtime. Serve the folder and open
the screen beside the app at 1440×900:

```bash
npx serve design   # e.g. http://localhost:3000/fiq-01-libraries.dc.html
```

Scenario states are URL params in both worlds (`?first-run`, `?view=empty`,
`?view=no-entitlement`, `?ungrounded`, `?running`, …).

## Repo layout

```
src/
  app/            routes (DESIGN-SPEC §4 route table)
  components/     shell/ · results/ · library/ · research/ · ui/ (shadcn, restyled)
  hooks/          useLibraries, useResults, useRunEvents, usePins, …  ← pages import ONLY these
  lib/data/       contracts/ · mock/ · http/ (later) · factory.ts
  proxy.ts        reserved network seam (empty at launch)
design/           the build package (spec + prototypes + screenshots)
docs/PLAN.md      milestone plan + progress
```

## Working rules (short form — full list in design/README.md)

1. Source over screenshots.
2. Tokens verbatim; components consume tokens, never literals.
3. Pages import hooks only — never a DAL implementation, `fetch`, or `localStorage`.
4. shadcn is behavior, not look.
5. No metering UI anywhere.
6. Every prototype empty/gated/loading state is reachable via `?scenario=`.
7. A11y baseline: brand-blue focus rings, keyboard map, labeled icon buttons.
