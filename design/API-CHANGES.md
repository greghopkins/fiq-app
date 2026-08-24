# FluidityIQ Redesign — API / resource changes

> **Greenfield context:** in this build these numbered shapes are the CONTRACTS that `lib/data/contracts` implements (see DATA-LAYER.md). The mock implementation is the executable spec for the backend team; the future HTTP adapter shims any endpoints that haven't adopted them yet. "Today" notes describe fiq-frontend/fiq-services-mono as reference.

Backend: fiq-services-mono (FastAPI), proxied same-origin as /pil_service/*, /chat_service/*, /billing_service/*.
Each item: what the redesign needs, why, and what exists today. Numbered for reference from HANDOFF.md and the overview page.

## 1. Libraries list — embed creator identity
- NEW: GET /pil_service/pils?include=stats,creators → rows + { created_by: { id, display_name } }.
- Today: pil-stats rows carry created_by_user_id only; the client calls a WorkOS server action (getUserDisplayLabelsByIds) to hydrate "Created by" chips → visible spinner in every shared chip.
- Redesign shows creator names inline in dense rows; a second round-trip per page defeats the density.

## 2. Workspace summary (rail + tab counts)
- NEW: GET /pil_service/pils/{pil_id}/summary → { searches: [{id, name, type, result_count, is_archived}], artifact_count, bookmark_count, thread_counts: {search_id: n} }.
- Today: rail-equivalent counts require useSearches + useArtifacts + useBookmarks + useThreads + useClusterResultsSummary (5 hooks, 5 requests) per view.
- One cheap cacheable call powers the rail tree, tabs, and ⌘K index.

## 3. Consolidated results payload
- CHANGE: GET /pil_service/searches/{id}/results → { rows[], aggregates: { assignee[], jurisdiction[], year[], ipc[] }, clustering: { status, group_count } }.
- Today: the client aggregates assignee/country/year from rows and lazy-fetches IPCR codes separately (use-ipcr-analytics); portfolio still ships 2D embedding coordinates nobody renders.
- Drop the coordinates field for utility (already unused), include aggregates server-side, and the analytics panel renders on first paint with no second fetch.

## 4. Push instead of poll
- NEW: SSE /pil_service/searches/{id}/events → clustering status transitions (queued/running/regrouping/failed/complete) and artifact processing status.
- Today: use-clustering-status polls; artifacts page has a manual green "Refresh Processing Status" button.
- The redesign shows status inline in the rail and tabs; polling at rail scope would multiply requests.
- The same stream carries run-progress events (stage, pct, live candidate count) that power the captive loading experiences on fiq-04/05/10.

## 5. Task-cost preview — DROPPED
- Plans are not task-metered; every cost-preview element was removed from the composer and CTAs. No endpoint needed. (Number kept so earlier references stay stable.)

## 6. Patent detail split + citation resolve
- CHANGE: GET /patents/{ucid}/overview (eager: title, abstract, assignee, dates, status, group, comparison, similarity, drawing manifest) + lazy GET …/claims, …/description, …/family, …/citations per drawer tab.
- Today: patent-details server action loads a large payload for the panel; family/citations/claims arrive together.
- NEW: GET /pil_service/searches/{id}/resolve?patent_id=… → the search-result row (rank, score, bookmark state) so research citations and popout deep links open the drawer with full row context.

## 7. Design search — keep client-side re-rank
- NO CHANGE: emphasis re-ranking stays client-side on cached embedding vectors (embed-design-emphasis-text action embeds the text; cosine runs in the browser — free, instant). Do not turn this into a billed search task.
- Optional: accept bookmark-filter + emphasis text as URL/search params for shareable deep links (client-encoded is fine).

## 8. Account overview
- NEW: GET /billing_service/account/overview → { plan, seats: {used, limit}, usage_by_capability, billing_attention: bool, invoices_preview }.
- Today: each account card loads independently (load-subscription, load-usage, load-invoice-preview, payment-method…), so tabs pop in one by one.
- One call renders fiq-07's single-screen account; per-card endpoints remain for mutations.

## 9. Admin
- KEEP: customers/activity/invoices/draft-invoices/overutilization endpoints as-is (Overutilization added since the first redesign pass — included in fiq-08).
- CHANGE: activity CSV should be a server endpoint (GET /admin/activity.csv?window=…) — today it's assembled in the browser (activity-csv.ts), which caps the window size.

## 10. Onboarding
- NEW (small): PATCH /billing_service/onboarding/state { step } — idempotent resume point so a refresh mid-wizard restores the exact step (today inferred from org metadata only at completion).

## 11. Sidebar pins
- NEW: GET /users/me/pins + PUT /users/me/pins { pinned_pil_ids: [], pinned_search_ids: [] } — per-user, cross-device persistence for the rail's pinned tree (prototype uses localStorage `fiq-pins`). Cheap and cacheable; also fold `pinned: bool` into the workspace-summary payload (#2) so the rail renders in one call.
- Same surface (or localStorage) carries two small prefs: `rail_pinned_only` (bool, DEFAULT true) and `rail_collapsed` (bool). localStorage is an acceptable v1 for all three.

## Non-goals (explicitly unchanged)
- Auth/entitlement claims (WorkOS): utility_patent_search, design_patent_search, portfolio_search, research_agent, connected_apps — all gating in the prototypes mirrors today's claims.
- Same-origin proxy rules (corporate-proxy constraint) — nothing here calls the backend origin directly.
- Excel export, sharing, bookmarks CRUD, thread CRUD — unchanged shapes.
