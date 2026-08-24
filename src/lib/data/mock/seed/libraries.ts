import type { LibraryRow } from "../../contracts";
import { MARCUS, PRIYA, SAM } from "./people";

/*
 * Verbatim from fiq-01-libraries.dc.html `libs`/`archived`, with identity
 * colors from RailTree.dc.html CATALOG (canonical where the two disagree:
 * Marine Sensor Arrays #2DD4BF over #96F5F1, AquaDyne Watch #FBBF24 over
 * #34D399 — the rail is where the color IS the identity).
 *
 * Prototype "updated" values are month/day only; year 2026 per the build
 * package timeframe. createdAt dates are invented (stable, pre-updatedAt).
 */

function lib(row: {
  id: string;
  name: string;
  details: string;
  color: string;
  isDefault?: boolean;
  isArchived?: boolean;
  createdBy?: { id: string; displayName: string };
  collab: number;
  searches: number;
  docs: number;
  createdAt: string;
  updatedAt: string;
}): LibraryRow {
  return {
    id: row.id,
    name: row.name,
    details: row.details,
    color: row.color,
    isDefault: row.isDefault ?? false,
    isArchived: row.isArchived ?? false,
    createdBy: row.createdBy ?? SAM,
    collaboratorCount: row.collab,
    searchCount: row.searches,
    artifactAndBookmarkCount: row.docs,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const libraries: LibraryRow[] = [
  lib({
    id: "lib-hydrofoil",
    name: "Hydrofoil Drive Systems",
    details:
      "Prior art and competitive landscape for the HF-3 hydrofoil propulsion program — foil actuation, ride control, and pod drivetrains.",
    color: "#46C0EC",
    isDefault: true,
    collab: 2,
    searches: 20,
    docs: 51,
    createdAt: "2025-09-18T00:00:00.000Z",
    updatedAt: "2026-08-12T00:00:00.000Z",
  }),
  lib({
    id: "lib-sensors",
    name: "Marine Sensor Arrays",
    details:
      "Sonar, LiDAR, and hull-mounted sensing prior art shared from the perception team's FTO work.",
    color: "#2DD4BF",
    createdBy: PRIYA,
    collab: 0,
    searches: 5,
    docs: 22,
    createdAt: "2025-11-03T00:00:00.000Z",
    updatedAt: "2026-08-09T00:00:00.000Z",
  }),
  lib({
    id: "lib-bottle",
    name: "Bottle & Closure Designs",
    details:
      "Design-patent clearance for the 2027 hydration line — bottle silhouettes, caps, and spout ornamentation.",
    color: "#A78BFA",
    collab: 0,
    searches: 4,
    docs: 31,
    createdAt: "2026-01-14T00:00:00.000Z",
    updatedAt: "2026-08-04T00:00:00.000Z",
  }),
  lib({
    id: "lib-aquadyne",
    name: "AquaDyne Competitive Watch",
    details:
      "Rolling portfolio analysis of AquaDyne Marine and adjacent propulsion filers; refreshed monthly for the IP committee.",
    color: "#FBBF24",
    collab: 5,
    searches: 4,
    docs: 74,
    createdAt: "2025-08-22T00:00:00.000Z",
    updatedAt: "2026-07-28T00:00:00.000Z",
  }),
  lib({
    id: "lib-outboard",
    name: "Electric Outboard Systems",
    details:
      "Tiller and transom-mount electric propulsion — drives, battery skegs, and cowling designs for the EO line.",
    color: "#60A5FA",
    createdBy: MARCUS,
    collab: 2,
    searches: 4,
    docs: 28,
    createdAt: "2025-10-09T00:00:00.000Z",
    updatedAt: "2026-07-25T00:00:00.000Z",
  }),
  lib({
    id: "lib-docking",
    name: "Autonomous Docking",
    details:
      "Vision-guided berthing, proximity sensing, and mooring robotics for the harbor-assist initiative.",
    color: "#4ADE80",
    collab: 0,
    searches: 3,
    docs: 17,
    createdAt: "2026-02-06T00:00:00.000Z",
    updatedAt: "2026-07-19T00:00:00.000Z",
  }),
  lib({
    id: "lib-coatings",
    name: "Hull Coatings & Materials",
    details:
      "Foul-release chemistry, doped gelcoats, and recyclable laminate stacks for next-gen hulls.",
    color: "#C084FC",
    collab: 0,
    searches: 3,
    docs: 26,
    createdAt: "2025-12-02T00:00:00.000Z",
    updatedAt: "2026-07-12T00:00:00.000Z",
  }),
  lib({
    id: "lib-deck",
    name: "Deck Hardware & Rigging",
    details:
      "Cleats, winches, and load-path hardware — clearance ahead of the 2027 deck refresh.",
    color: "#FB923C",
    collab: 0,
    searches: 3,
    docs: 12,
    createdAt: "2026-03-11T00:00:00.000Z",
    updatedAt: "2026-07-03T00:00:00.000Z",
  }),
  lib({
    id: "lib-hvac",
    name: "Marine HVAC & Refrigeration",
    details:
      "Seawater-loop chillers and galley refrigeration modules for the cabin-comfort program.",
    color: "#22D3EE",
    collab: 0,
    searches: 2,
    docs: 9,
    createdAt: "2026-04-01T00:00:00.000Z",
    updatedAt: "2026-06-26T00:00:00.000Z",
  }),
  lib({
    id: "lib-trailer",
    name: "Trailer & Launch Systems",
    details:
      "Self-aligning bunks and powered winches — accessories FTO for the trailer partnership.",
    color: "#FACC15",
    collab: 0,
    searches: 2,
    docs: 8,
    createdAt: "2026-03-27T00:00:00.000Z",
    updatedAt: "2026-06-18T00:00:00.000Z",
  }),
  lib({
    id: "lib-nav",
    name: "Navigation Display Designs",
    details:
      "Chartplotter bezels, glass-helm layouts, and mounting arms — ornamental clearance for the helm suite.",
    color: "#F472B6",
    collab: 0,
    searches: 3,
    docs: 14,
    createdAt: "2026-01-29T00:00:00.000Z",
    updatedAt: "2026-06-05T00:00:00.000Z",
  }),
  lib({
    id: "lib-stealth",
    name: "Acoustic Stealth Program",
    details:
      "Decoupled mounts and anechoic treatments for low-signature survey craft.",
    color: "#94A3B8",
    collab: 3,
    searches: 2,
    docs: 11,
    createdAt: "2025-10-30T00:00:00.000Z",
    updatedAt: "2026-05-22T00:00:00.000Z",
  }),
  lib({
    id: "lib-desal",
    name: "Desalination Modules",
    details:
      "Energy-recovery RO pumps and compact watermaker skids shared from the systems team.",
    color: "#34D399",
    createdBy: PRIYA,
    collab: 1,
    searches: 3,
    docs: 19,
    createdAt: "2025-12-17T00:00:00.000Z",
    updatedAt: "2026-05-09T00:00:00.000Z",
  }),
  lib({
    id: "lib-jetdrive",
    name: "Legacy Jet Drive IP",
    details:
      "Axial-flow impellers and reverse-bucket linkages retained from the jet-drive era.",
    color: "#F87171",
    collab: 0,
    searches: 2,
    docs: 23,
    createdAt: "2025-09-02T00:00:00.000Z",
    updatedAt: "2026-04-30T00:00:00.000Z",
  }),
  lib({
    id: "lib-arch-pump",
    name: "Legacy Pump Concepts",
    details: "2022 impeller and jet-drive concepts, superseded by the HF program.",
    color: "#94A3B8",
    isArchived: true,
    collab: 0,
    searches: 0,
    docs: 0,
    createdAt: "2022-05-10T00:00:00.000Z",
    updatedAt: "2025-03-01T00:00:00.000Z",
  }),
  lib({
    id: "lib-arch-fto",
    name: "2023 Freedom-to-Operate",
    details: "Closed FTO review for the SeaSled launch.",
    color: "#94A3B8",
    isArchived: true,
    collab: 0,
    searches: 0,
    docs: 0,
    createdAt: "2023-02-15T00:00:00.000Z",
    updatedAt: "2024-11-01T00:00:00.000Z",
  }),
];

/*
 * Declared Innovation Library chip counts. Hydrofoil's split is prototype
 * truth (fiq-02: "Artifacts · 3", "Bookmarks · 48" — and 3 + 48 = fiq-01's
 * 51 docs). Other libraries only declare a docs total; the artifact/bookmark
 * split is invented as min(3, docs÷8) artifacts, rest bookmarks.
 */
export const innovationCounts: Record<
  string,
  { artifacts: number; bookmarks: number }
> = {
  "lib-hydrofoil": { artifacts: 3, bookmarks: 48 },
  "lib-sensors": { artifacts: 2, bookmarks: 20 },
  "lib-bottle": { artifacts: 3, bookmarks: 28 },
  "lib-aquadyne": { artifacts: 3, bookmarks: 71 },
  "lib-outboard": { artifacts: 3, bookmarks: 25 },
  "lib-docking": { artifacts: 2, bookmarks: 15 },
  "lib-coatings": { artifacts: 3, bookmarks: 23 },
  "lib-deck": { artifacts: 1, bookmarks: 11 },
  "lib-hvac": { artifacts: 1, bookmarks: 8 },
  "lib-trailer": { artifacts: 1, bookmarks: 7 },
  "lib-nav": { artifacts: 1, bookmarks: 13 },
  "lib-stealth": { artifacts: 1, bookmarks: 10 },
  "lib-desal": { artifacts: 2, bookmarks: 17 },
  "lib-jetdrive": { artifacts: 2, bookmarks: 21 },
  "lib-arch-pump": { artifacts: 0, bookmarks: 0 },
  "lib-arch-fto": { artifacts: 0, bookmarks: 0 },
};
