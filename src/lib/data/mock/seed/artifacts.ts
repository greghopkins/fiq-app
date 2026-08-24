import type { ArtifactRow } from "../../contracts";

/*
 * The fiq-02 Innovation Library sample rows (3 artifacts + 3 bookmarks),
 * verbatim. Sizes come from the meta strings ("PDF · 2.1 MB"). The bookmark
 * of EP 4,188,220 A1 originates from a search with no seeded result rows —
 * store.artifactsFor keeps it visible regardless. Its fiq-02 title differs
 * from fiq-04's row title for US 11,842,301 B2; each is kept verbatim.
 */
export const artifacts: ArtifactRow[] = [
  {
    kind: "artifact",
    id: "art-hf-1",
    libId: "lib-hydrofoil",
    name: "HF-3 propulsion whitepaper.pdf",
    notes: "Baseline architecture for pod sealing claims",
    fileType: "application/pdf",
    sizeBytes: 2_202_010, // 2.1 MB
    processingStatus: "processed",
    uploadedAt: "2026-07-30T00:00:00.000Z",
  },
  {
    kind: "artifact",
    id: "art-hf-2",
    libId: "lib-hydrofoil",
    name: "Foil actuator CAD notes.docx",
    notes: null,
    fileType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    sizeBytes: 655_360, // 640 KB
    processingStatus: "processing",
    uploadedAt: "2026-08-12T00:00:00.000Z",
  },
  {
    kind: "artifact",
    id: "art-hf-3",
    libId: "lib-hydrofoil",
    name: "Competitor teardown — AquaDyne pod.pdf",
    notes: "2025 teardown photos + measurements",
    fileType: "application/pdf",
    sizeBytes: 9_122_611, // 8.7 MB
    processingStatus: "processed",
    uploadedAt: "2026-06-18T00:00:00.000Z",
  },
  {
    kind: "bookmark",
    id: "bm-hf-1",
    libId: "lib-hydrofoil",
    ucid: "US 11,842,301 B2",
    title: "Retractable hydrofoil assembly with integrated drive",
    fromSearchId: "srch-hf-01",
    fromSearchName: "Compact hydrofoil propulsion unit",
    bookmarkedAt: "2026-08-11T00:00:00.000Z",
  },
  {
    kind: "bookmark",
    id: "bm-hf-2",
    libId: "lib-hydrofoil",
    ucid: "EP 4,188,220 A1",
    title: "Foil trim actuator with fail-safe retraction",
    fromSearchId: "srch-hf-02",
    fromSearchName: "Ride-height control & foil trim",
    bookmarkedAt: "2026-08-09T00:00:00.000Z",
  },
  {
    kind: "bookmark",
    id: "bm-hf-3",
    libId: "lib-hydrofoil",
    ucid: "US D961,870 S",
    title: "Propulsion pod for watercraft",
    fromSearchId: "srch-hf-03",
    fromSearchName: "Foil pod housing — ornamental",
    bookmarkedAt: "2026-08-06T00:00:00.000Z",
  },
];
