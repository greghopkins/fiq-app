# DESIGN-SPEC.md — visual & interaction spec

> **Greenfield context (read first):** this build is a NEW app (see README.md) — not a restyle of fiq-frontend. Wherever this spec names old-repo files (button.tsx, results-grid.tsx, top-bar.tsx…) they identify the legacy component whose ROLE the new component replaces — reference for behavior, never code to port. All AG Grid references are superseded by TanStack Table with the SAME metrics (44px rows, 36px uppercase headers, column tiers, setColumnVisibility from a container resize observer). Data/endpoint notes map to DATA-LAYER.md contracts. The PR order in §9 is superseded by README milestones.


Legacy reference repo: FluidityIQ/fiq-frontend. Target: the NEW app per README.md (Next 16 + Tailwind v4 + shadcn + TanStack Table + SWR).
Prototypes in this project are the spec: fiq-01…10 + fiq-12 (edge pages), plus shared components RailTree / RailCollapsed / RailPinnedToggle / CommandK / AccountMenu (.dc.html, mounted via <dc-import> on every screen). Before-states: legacy-*.dc.html (recreated from source, reference only).
Design rationale with old→new values: fiq-13-design-language.dc.html. API deltas: API-CHANGES.md.

## 1. Token changes (src/app/globals.css)
```css
:root {
  --primary: 217 50% 21%;            /* was 197 82% 60% — actions become navy #1B3150 */
  --accent: 197 82% 60%;             /* brand blue #46C0EC, now STATE only (focus/active/selection) */
  --ring: 197 82% 60%;
  --link: 200 72% 40%;               /* NEW #1D7FB0 — interactive text */
  --background: 210 33% 97%;         /* canvas #F4F7FA (was slate-50) */
  --border: 213 33% 92%;             /* #E3EAF2 */
  --radius: 0.625rem;                /* was 0.825rem */
  --sidebar-background: 217 55% 13%; /* rail #0F1C33 (new surface) */
  --header-height: 3.5rem;           /* was 6rem; the compact-header hack becomes the default */
}
/* retire: --fiq-tertiary-1 as a chrome background */
```

## 2. Type system (already loaded in src/fonts.ts — no new downloads)
- Urbanist: all UI text. Page titles 21–24/800 tracking -1%; row titles 14.5–15/700; body 13–13.5.
- Oswald: section micro-labels 10–11px, +14–16% letterspacing, uppercase; stat numerals.
- Source Code Pro: EVERY id, date, count, percentage. Tabular alignment in columns.
- Floors: 11px absolute, 12px interactive.

## 3. Shell rewrite (biggest structural change)
- Delete: top-bar.tsx two-row header, sub-nav-menu.tsx, library-sub-nav-menu.tsx, search-sub-nav-menu.tsx, submenu-nav-item.tsx, breadcrumb usage as primary nav.
- Add: app-rail.tsx — 240px dark (#0F1C33) rail: ⌘K jump, PINNED tree, account row. (No plan-usage meter — plans aren't task-metered.)
- Rail tree (RailTree.dc.html): shows ALL libraries and searches — first 10 searches per library with a "Show all N…" callout (no "+N more" dead end). Pinning (lucide Pin, toggles on rail rows, library cards, and search rows) sorts the item to the TOP of its list and keeps it always visible above the cap — no divider; order alone signals it. The org's default library gets a gold star, always sorts first, and starts expanded (no default → nothing auto-expands). Every library is expandable; exactly ONE library and ONE search open at a time (chevron accordion, ~280ms max-height+opacity animation). Current context is always visible and auto-expanded. Pins persist per-user (prototype: localStorage `fiq-pins` + `fiq-pins-changed` event; production: API-CHANGES #11).
- Rail collapses to a 3rem icon column using the repo's EXISTING src/components/ui/sidebar.tsx (shadcn): SidebarProvider + Sidebar collapsible="icon" + SidebarTrigger (PanelLeft, in the top bar) + SidebarMenuButton tooltip=… per item. Tokens: SIDEBAR_WIDTH 16rem → 15rem to match 240px, SIDEBAR_WIDTH_ICON 3rem; keyboard ⌘/Ctrl+B; state persists (shadcn cookie `sidebar_state`). Prototypes model this with a RailCollapsed component + `fiq-rail-collapsed` localStorage key.
- Collapsed rail (RailCollapsed.dc.html) is context-scoped, not a mini-tree: on /libraries it shows ONLY the default library (gold star badge, carried through every context) + pinned libraries as 20px letter tiles (first letter on the library's color); in a library or search it shows ONLY the current library + that library's pinned sibling searches (never other libraries), in the same catalog order as the expanded tree. The open search sits in a "well" — 40px light container (rgba(255,255,255,0.055), 11px radius) with a 2px cyan inset left edge — wrapping its Results/Groups/Research view tiles. Search-type tiles use the SAME outline icons/colors as the expanded tree (magnifier #7FB6DB / image #B79DF0 / briefcase #7FD1A8). If nothing is pinned in scope, a dashed callout explains how to pin. All items get real popovers (fixed-position, arrowed, 150ms fade-slide from the rail) — not title-attr tooltips. No notification bell here.
- Rail toggle is a PULL TAB: a 30px-tall navy (#0F1C33) half-pill extending from the rail's outer edge into the header row (margin-left = that header's padding so it sits flush), PanelLeft icon, hover fades to a lighter navy via a left-anchored gradient (no hard seam), small close shadow. Same tab both states; ⌘/Ctrl+B still works.
- Rail scroll affordances: when the tree overflows, a bottom fade (30px, into #0F1C33) + a centered down-chevron appear over the sticky footer boundary, and a mirrored top fade appears under the header once scrolled; chevron click smooth-scrolls to bottom; all fade in/out ~200ms. No hard divider lines.
- "Only show pinned" toggle (RailPinnedToggle.dc.html): pinned to the rail bottom, directly above the Support/Feedback/account footer (which is pinned to the bottom edge, no separator above it). Mini switch, sticky per user, DEFAULT ON — filters both libraries and searches to pinned + current context; empty result shows a dashed hint.
- Pin affordances: rail rows reveal their pin only on row hover / focus-visible (Cursor-style; pinned items keep a filled pin always). Library/search CARDS instead put "Pin to sidebar / Unpin from sidebar" as the FIRST kebab-menu item (lucide Pin icon, like every menu item — all menus carry icons) with a small filled-pin indicator beside the kebab when pinned. Pin/unpin reorders animate via FLIP (220–260ms, cubic-bezier(0.2,0,0.2,1)) in both rail states.
- Add: 56px white top bar: pull tab, breadcrumb path, avatar. Border-bottom #E3EAF2, no shadow. NO bell — notifications live inside the avatar menu (AccountMenu.dc.html).
- Spec: rail markup in every fiq-0x file, aside[data-screen-label="Rail"].

## 4. Route consolidation
| Today | Redesign |
| --- | --- |
| /libraries (card grid) | /libraries — dense rows, filter-as-you-type, archived toggle (fiq-01) |
| /libraries/[id]/searches + /artifacts | one library workspace, tabs Searches / Innovation Library (fiq-02) |
| /searches/new + ?type=design + ?type=portfolio | one composer, type switcher, cost preview (fiq-03) |
| /searches/[id]/results + /groups + /reports | one workspace: table + analytics panel + groups-as-filters + research tab; patent DRAWER replaces default popout (fiq-04/05/06) |
| /account/* (6 pages) | one screen, left sub-nav (fiq-07) |
| /admin/* (5 pages) | one console, tabs incl. Overutilization (fiq-08) |
| /account/onboarding | 4-step wizard, progress rail, partner variant (fiq-09) |
| /no-access, /suspended, (patent-popout) | branded gates + structured popout (fiq-12) |

## 5. Component deltas (src/components/ui + internal)
- button.tsx: rounded-full → rounded-lg; default h-9.5; keep pill ONLY via a new "chip" variant.
- card.tsx: rounded-2xl shadow-sm → rounded-[10px] shadow-none border.
- info-card.tsx: retire slate header band + hover shadow-lg; flat bordered card, inline title row.
- badge.tsx: default fill bg-primary → bg-slate-100 text-slate-700; add mono count variant.
- status-pill.tsx: keep for legal status only. NEW ScoreBucket (mono % + 4-bar bucket, #1D7FB0 on #D7E1EC) replaces SimilarityPill.
- search-type-badge.tsx: unchanged colors (blue/violet/emerald), reused in rail tree.
- results table (replaces legacy results-grid.tsx): TanStack Table, 44px rows / 36px headers; thumbnails behind a toggle; bookmark col 44px; analytics selections render as removable filter chips. Columns shed in RESPONSIVE tiers as free width shrinks (panels docking, rail expanding, narrow viewport): Comparison summary (✓ alike / ≠ differs) needs ≥ ~1000px, Group ≥ ~780px, Filed ≥ ~660px (TanStack Table: column visibility driven by a container ResizeObserver). Panels self-clamp so the table always keeps a workable width: Analytics/Details take 24%/36% of the workspace when both open (30%/44% solo), floors 240px/340px, drag-resize within those bounds. Target: everything holds at 1440px. The same alike/differs pair always appears in the Details panel's "Why it matched" card for utility searches that carry an invention description — the column hiding never removes the data.
- patent-detail-sidebar.tsx: becomes the DETAILS panel — docked, closable, drag-resizable right panel (repo's existing ui/resizable.tsx: ResizablePanelGroup + ResizableHandle); prev/next walks the ranked list; × close icon (matched on both panels). For utility searches with an invention description the alike/differs comparison ALWAYS appears in its "Why it matched" card, so hiding the table column never loses data. The popout window remains for two-monitor use, synced via BroadcastChannel (existing patent-detail-popout.ts). Prototype: fiq-04 (click any row; drag the panel's left edge).
- Analytics becomes a SIBLING full-height right-docked panel next to Details, and both render UNDER the results header (info-arch children of the result, not siblings of it). When closed, a vertical tray on the right edge shows rotated "Details" / "Analytics" tabs, each mirroring its shortcut key.
- Strategy = LEFT dock on all three results pages: 36px tray tab (vertical label + S kbd) opening a 250px panel. Utility: invention description, filters, attached artifacts — CLOSED by default. Design: query image, description, filters, emphasis — OPEN by default. Portfolio: ID-list scope (pasted count, resolved/dupes), assignee chips, jurisdictions, grouping method, last run, "Edit ID list" — CLOSED by default; portfolios have NO invention description (confirmed in source).
- Keyboard map on results pages, with a hints bar at the bottom and keys mirrored on the tray tabs: J/K and ↑/↓ move selection · Enter toggles Details for selection · Space toggles Analytics · B bookmark · R Details · A Analytics · S Strategy · Esc closes ALL panels ("close panels").
- CommandK.dc.html → repo's ui/command.tsx (shadcn Command in a Dialog): "Jump to…" trigger row on every rail page + ⌘K; today's copy scopes it to libraries and searches (under the covers it can jump anywhere — keep the target list extensible).
- AccountMenu.dc.html: avatar menu hosts profile, notifications (with unread badge), account/admin links, log out — every item with its lucide icon.

## 6. Empty & gated states (from the empty-states exploration)
Blank pages never ship as bare "No X found" text. The prototypes carry each treatment as a URL-reachable state (also a Tweaks prop):
- fiq-01?first-run — guided welcome: the Library → Search → Bookmark loop as 3 step cards, only step 1 actionable; dashed ghost row where the first library will land; rail shows 0.
- fiq-02?view=empty — Searches tab becomes an inline composer teaser ("What are you searching for?" + type chips + textarea); Innovation Library tab shows ghost rows + a dashed "Bring this library to life" card (add artifact / bookmark from a search).
- fiq-02?view=no-entitlement — explain & route: why search is unavailable, who can fix it (admin), View plans + Email your admin; New search button hidden.
- fiq-06?ungrounded — research gate: "The agent needs something to read" + routes to results/artifacts; context chips at 0; composer hidden.
- fiq-06 (new session) — starter-question cards, already in the populated prototype.
- fiq-04?running — captive search-run experience: staged progress (parse → embed → scan → score → group) streamed over the run event feed (API-CHANGES #4), live candidate count, shimmer skeleton rows, elapsed clock, Notify me + Cancel, explicit "you can leave" copy. Completion reveals the results table in place. Same captive pattern on fiq-05 (design) and fiq-10 (portfolio).
Copy rules: never "No X found" (reads like a failed query); say what the thing is, show the payoff, light exactly one primary action; ghost layout borrows the filled page's geometry.

## 7. Interaction contracts shown in prototypes
- Analytics chart click ⇄ table filter state ⇄ chips row (TanStack `columnFilters` — one source of truth for charts, chips, and rows).
- Groups page → clicking a cluster applies cluster filter on the results table (replaces navigation).
- ⌘K "Jump to…": libraries + searches (client-side over /workspace-summary payload; target list extensible).
- Share button on results copies a stateful deep link (view + filters + panel state).
- NO metered-billing UI anywhere: plans aren't task-metered — cost callouts were removed from the composer and CTAs (API-CHANGES #5 is dropped).
- Research citations deep-link to the drawer (resolve endpoint — API-CHANGES.md #6).

## 8. Screen → prototype map
fiq-01 Libraries · fiq-02 Library workspace · fiq-03 Composer · fiq-04 Utility results · fiq-10 Portfolio results (coherence clustering, no description comparison) · fiq-05 Design results · fiq-06 Research · fiq-07 Account · fiq-08 Admin · fiq-09 Onboarding · fiq-12 no-access/suspended/popout · fiq-13 design language.
Shared components (dc-import on every screen): RailTree (expanded tree: pins, accordion, show-more, scroll fades), RailCollapsed (context-scoped icon rail), RailPinnedToggle, CommandK, AccountMenu.
Legacy references: legacy-app.dc.html (#libraries #searches #artifacts #newsearch #results #groups #research #design #popout), legacy-account.dc.html (#settings #subscription #usage #spending #team #apikeys #onboarding #noaccess #suspended), legacy-admin.dc.html (#customers #overutilization #activity #invoices #drafts).

## 9. Delivery order (suggested PRs)
1. Tokens + button/card/badge restyle (pure CSS/class change, no layout).
2. Shell: rail + 56px bar behind a feature flag; old header kept until parity.
3. Results workspace merge (biggest; includes drawer-first patent detail).
4. Library + composer consolidation.
5. Account/admin consolidation + edge pages.
6. Remove old routes + dead components.
