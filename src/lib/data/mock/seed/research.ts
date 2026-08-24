import type { Thread } from "../../contracts";

/*
 * Threads from fiq-06-research.dc.html. Only thread 1's transcript ships in
 * the prototype (its declared count is 6 with 4 messages shown — the
 * declared count wins; see store.threads). Threads 2–3 are list-only.
 * Message text is markdown-lite (**bold**, *italic*, - bullets), rendered
 * by M8's message body.
 */

const NOVELTY_MEMO = `**Novelty assessment — sealed coolant raceway (draft)**

Your distinguishing combination is *(a)* a fully sealed coolant loop inside a *(b)* retractable strut raceway that also carries power conduits, with *(c)* no flexible service loops. The closest art splits this combination:

- \`US 11,842,301 B2\` (AquaDyne) claims the sealed loop and the shared raceway — but its claim 1 requires contra-rotating propulsors, and the raceway carries coolant only, not power. **Strongest single reference.**
- \`US 11,701,922 B1\` (AquaDyne) anticipates the water-coupled thermal path via a conformal jacket, but is silent on retraction — the manifold assumes a fixed pod.
- \`US 11,318,997 B2\` teaches blind-mate coolant couplings at the strut interface, which an examiner could combine with the above under §103.

Recommended claim language: tie the seal boundary to the *retraction envelope* ("maintained across all strut positions") — none of the 412 results claims sealing as a function of strut position.`;

const MANIFOLD_ANSWER = `Its manifold is a **single-penetration** design: one bulkhead fitting feeds a conformal jacket around the stator (col. 6, ll. 42–58). Yours distributes coolant through the strut raceway with **two rotating-seal penetrations** at the pod interface.

Practical consequence: their jacket cannot survive strut articulation — the fitting is rigid — which is exactly the gap your "maintained across all strut positions" limitation exploits.`;

export const threads: Thread[] = [
  {
    id: "thr-hf-1",
    libId: "lib-hydrofoil",
    searchId: "srch-hf-01",
    name: "Novelty memo — coolant raceway",
    messageCount: 6,
    createdAt: "2026-08-10T00:00:00.000Z",
    updatedAt: "2026-08-12T00:00:00.000Z",
    messages: [
      {
        id: "msg-hf-1-1",
        role: "user",
        text: "Draft a novelty assessment for our sealed coolant raceway claim against the strongest results in this search.",
        citations: [],
        createdAt: "2026-08-12T14:02:00.000Z",
      },
      {
        id: "msg-hf-1-2",
        role: "assistant",
        text: NOVELTY_MEMO,
        citations: [
          { patentId: "US 11,842,301" },
          { patentId: "US 11,701,922" },
          { patentId: "US 11,318,997" },
        ],
        createdAt: "2026-08-12T14:02:40.000Z",
      },
      {
        id: "msg-hf-1-3",
        role: "user",
        text: "How does US 11,701,922 differ on the manifold specifically?",
        citations: [],
        createdAt: "2026-08-12T14:05:00.000Z",
      },
      {
        id: "msg-hf-1-4",
        role: "assistant",
        text: MANIFOLD_ANSWER,
        citations: [],
        createdAt: "2026-08-12T14:05:30.000Z",
      },
    ],
  },
  {
    id: "thr-hf-2",
    libId: "lib-hydrofoil",
    searchId: "srch-hf-01",
    name: "Claim chart vs AquaDyne bookmarks",
    messageCount: 11,
    createdAt: "2026-08-04T00:00:00.000Z",
    updatedAt: "2026-08-06T00:00:00.000Z",
    messages: [],
  },
  {
    id: "thr-hf-3",
    libId: "lib-hydrofoil",
    searchId: "srch-hf-01",
    name: "Landscape brief for IP committee",
    messageCount: 4,
    createdAt: "2026-07-27T00:00:00.000Z",
    updatedAt: "2026-07-29T00:00:00.000Z",
    messages: [],
  },
];

/*
 * Deterministic assistant replies, cycled by sendMessage. Themed on the four
 * fiq-06 starter questions so live demos read plausibly in any order.
 */
export const cannedReplies: { text: string; citations: { patentId: string }[] }[] = [
  {
    text: `**Novelty snapshot — your distinguishing combination**

The sealed-loop + shared-raceway + no-service-loop combination is split across the strongest art: \`US 11,842,301 B2\` claims the loop and raceway but requires contra-rotating propulsors; \`US 11,701,922 B1\` covers the water-coupled thermal path but assumes a fixed pod; \`US 11,318,997 B2\` supplies blind-mate couplings an examiner could combine under §103.

Safest ground: claim sealing **as a function of strut position** — none of the 412 results does.`,
    citations: [
      { patentId: "US 11,842,301" },
      { patentId: "US 11,701,922" },
      { patentId: "US 11,318,997" },
    ],
  },
  {
    text: `**AquaDyne Marine is accelerating fastest.** It holds 38 of the high-relevance results here, with filings peaking in 2023 (18 high-band) and EP validations broadening since \`EP 3,992,072 B1\`. Nautel Systems is second on actuation networks; Bluewater Robotics concentrates on ride-height sensing rather than drivetrains.

Watch the pod-drivetrain group (61 results, 86% avg match) — that's where the acceleration lands closest to your claims.`,
    citations: [{ patentId: "US 11,842,301" }, { patentId: "EP 3,992,072" }],
  },
  {
    text: `**Claim chart — bookmarks vs your claim 1 language**

- *"strut retractable relative to a hull"* — taught by \`US 11,842,301 B2\`; **absent** from \`US 11,701,922 B1\` (fixed mounting).
- *"sealed coolant loop … ambient water"* — both AquaDyne references teach it; \`EP 4,188,220 A1\` is silent (actuation only).
- *"raceway for coolant and power conduits"* — no bookmark combines both conduits in one raceway. That's the chart's empty column.`,
    citations: [{ patentId: "EP 4,188,220" }, { patentId: "US 11,701,922" }],
  },
  {
    text: `**White space this result set suggests**

1. Sealing claimed *as a function of strut position* — unclaimed across all 412 results.
2. Combined power + coolant routing in a single retractable raceway — \`US 11,318,997 B2\` stops at the coupling interface.
3. Thermal-path claims tied to retraction state (cooling in stowed vs deployed mode) — the corpus treats cooling as position-independent.`,
    citations: [{ patentId: "US 11,318,997" }],
  },
];
