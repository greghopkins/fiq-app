import type { SearchRow, SearchType } from "../../contracts";

/*
 * Hydrofoil searches verbatim from fiq-02-library.dc.html `searches` (ids
 * keep the prototype order); other libraries' searches from RailTree.dc.html
 * CATALOG. lastRun month/day values get year 2026; createdAt is derived
 * (lastRun − 75 days) since the prototypes don't declare creation dates.
 */

const created = (lastRunAt: string): string =>
  new Date(Date.parse(lastRunAt) - 75 * 86_400_000).toISOString();

function search(row: {
  id: string;
  libId: string;
  name: string;
  type: SearchType;
  description?: string | null;
  results: number;
  bookmarks?: number;
  lastRun: string; // "2026-08-12"
  isArchived?: boolean;
  queryImageUrl?: string | null;
  seedPatentIds?: string[];
}): SearchRow {
  const lastRunAt = `${row.lastRun}T00:00:00.000Z`;
  return {
    id: row.id,
    libId: row.libId,
    name: row.name,
    type: row.type,
    description: row.description ?? null,
    resultCount: row.results,
    bookmarkCount: row.bookmarks ?? 0,
    createdAt: created(lastRunAt),
    lastRunAt,
    isArchived: row.isArchived ?? false,
    status: "ready",
    queryImageUrl: row.queryImageUrl ?? null,
    seedPatentIds: row.seedPatentIds ?? [],
  };
}

const hydrofoil: SearchRow[] = [
  search({
    id: "srch-hf-01",
    libId: "lib-hydrofoil",
    name: "Compact hydrofoil propulsion unit",
    type: "utility",
    description:
      "Electric pod drive integrating motor, gearbox, and contra-rotating props inside a retractable foil strut; emphasis on sealing and thermal paths.",
    results: 412,
    bookmarks: 12,
    lastRun: "2026-08-12",
  }),
  search({
    id: "srch-hf-02",
    libId: "lib-hydrofoil",
    name: "Ride-height control & foil trim",
    type: "utility",
    description:
      "Closed-loop ride-height regulation using hull-mounted height sensors and active flap trim on the main foil.",
    results: 268,
    bookmarks: 7,
    lastRun: "2026-08-10",
  }),
  search({
    id: "srch-hf-03",
    libId: "lib-hydrofoil",
    name: "Foil pod housing — ornamental",
    type: "design",
    description:
      "Refined from 9 bookmarked designs — nacelle silhouettes with faired leading edges and recessed prop hubs.",
    results: 180,
    bookmarks: 9,
    lastRun: "2026-08-08",
    /* Query-image filename from the fiq-05 strategy panel (placeholder art). */
    queryImageUrl: "pod-concept-v4.png",
    seedPatentIds: ["D912 304", "D948 112", "D961 870", "D975 233"],
  }),
  search({
    id: "srch-hf-04",
    libId: "lib-hydrofoil",
    name: "AquaDyne Marine — granted fleet",
    type: "portfolio",
    description:
      "All granted patents assigned to AquaDyne Marine and subsidiaries; family-grouped for the quarterly IP committee review.",
    results: 640,
    bookmarks: 18,
    lastRun: "2026-08-05",
  }),
  search({
    id: "srch-hf-05",
    libId: "lib-hydrofoil",
    name: "Cavitation mitigation surfaces",
    type: "utility",
    description:
      "Micro-textured foil surfaces and ventilation channels reducing cavitation onset at high loading.",
    results: 391,
    bookmarks: 4,
    lastRun: "2026-07-30",
  }),
  search({
    id: "srch-hf-06",
    libId: "lib-hydrofoil",
    name: "Submerged motor cooling loops",
    type: "utility",
    description:
      "Sealed coolant jackets and water-coupled thermal paths for in-pod electric machines.",
    results: 233,
    bookmarks: 5,
    lastRun: "2026-08-02",
  }),
  search({
    id: "srch-hf-07",
    libId: "lib-hydrofoil",
    name: "Quick-swap pod couplings",
    type: "utility",
    description:
      "Blind-mate power and coolant couplings for dockside pod exchange at the strut interface.",
    results: 187,
    bookmarks: 6,
    lastRun: "2026-07-28",
  }),
  search({
    id: "srch-hf-08",
    libId: "lib-hydrofoil",
    name: "Folding propeller mechanisms",
    type: "utility",
    description:
      "Folding and feathering propeller hubs reducing drag when unpowered.",
    results: 301,
    bookmarks: 3,
    lastRun: "2026-07-25",
  }),
  search({
    id: "srch-hf-09",
    libId: "lib-hydrofoil",
    name: "Strut retraction kinematics",
    type: "utility",
    description:
      "Four-bar and telescoping retraction paths clearing the hull aperture.",
    results: 226,
    bookmarks: 2,
    lastRun: "2026-07-22",
  }),
  search({
    id: "srch-hf-10",
    libId: "lib-hydrofoil",
    name: "Battery enclosure sealing",
    type: "utility",
    description:
      "IP68 enclosure and penetrator claims for submerged battery packs.",
    results: 174,
    bookmarks: 0,
    lastRun: "2026-07-18",
  }),
  search({
    id: "srch-hf-11",
    libId: "lib-hydrofoil",
    name: "Wake & height sensing arrays",
    type: "utility",
    description:
      "Lidar, pressure-tap, and ultrasonic height estimation ahead of the main foil.",
    results: 289,
    bookmarks: 4,
    lastRun: "2026-07-15",
  }),
  search({
    id: "srch-hf-12",
    libId: "lib-hydrofoil",
    name: "Helm & throttle interfaces — ornamental",
    type: "design",
    description:
      "Helm console and throttle lever ornamental designs for foiling craft.",
    results: 141,
    bookmarks: 2,
    lastRun: "2026-07-11",
    queryImageUrl: "helm-sketch-02.png",
  }),
  search({
    id: "srch-hf-13",
    libId: "lib-hydrofoil",
    name: "Composite foil layup methods",
    type: "utility",
    description:
      "Prepreg layup schedules and spar integration for high-aspect foils.",
    results: 356,
    bookmarks: 1,
    lastRun: "2026-07-08",
  }),
  search({
    id: "srch-hf-14",
    libId: "lib-hydrofoil",
    name: "Anti-fouling foil coatings",
    type: "utility",
    description:
      "Silicone-epoxy and micro-textured coatings tuned for high-shear foil surfaces.",
    results: 163,
    bookmarks: 0,
    lastRun: "2026-07-03",
  }),
  search({
    id: "srch-hf-15",
    libId: "lib-hydrofoil",
    name: "Regen mode drivetrains",
    type: "utility",
    description:
      "Propeller windmilling and regenerative charging while under sail.",
    results: 218,
    bookmarks: 3,
    lastRun: "2026-06-27",
  }),
  search({
    id: "srch-hf-16",
    libId: "lib-hydrofoil",
    name: "Steering & tiller linkages",
    type: "utility",
    description:
      "Push-pull cable and drive-by-wire steering for strut-mounted pods.",
    results: 195,
    bookmarks: 1,
    lastRun: "2026-06-20",
  }),
  search({
    id: "srch-hf-17",
    libId: "lib-hydrofoil",
    name: "Charging dock geometry — ornamental",
    type: "design",
    description: "Dockside charging cradle silhouettes and connector fairings.",
    results: 128,
    bookmarks: 1,
    lastRun: "2026-06-14",
    queryImageUrl: "dock-cradle-v1.png",
  }),
  search({
    id: "srch-hf-18",
    libId: "lib-hydrofoil",
    name: "Bluewater Robotics — cited fleet",
    type: "portfolio",
    description:
      "Every Bluewater Robotics patent citing our granted fleet; watch list for oppositions.",
    results: 480,
    bookmarks: 7,
    lastRun: "2026-06-09",
  }),
  search({
    id: "srch-hf-19",
    libId: "lib-hydrofoil",
    name: "Impeller blade geometry",
    type: "utility",
    description:
      "Skewed and rake-optimized impeller sections for low-cavitation waterjets.",
    results: 247,
    bookmarks: 2,
    lastRun: "2026-06-03",
  }),
  search({
    id: "srch-hf-20",
    libId: "lib-hydrofoil",
    name: "Nav light housings — ornamental",
    type: "design",
    description:
      "Bow and stern light housing designs integrated into foil struts.",
    results: 116,
    bookmarks: 0,
    lastRun: "2026-05-28",
    queryImageUrl: "nav-housing-r3.png",
  }),
  /* fiq-02 declares "1 archived search" without showing it; row invented. */
  search({
    id: "srch-hf-21",
    libId: "lib-hydrofoil",
    name: "Waterjet transition concepts",
    type: "utility",
    description:
      "Early jet-to-foil transition drivetrains, superseded by the pod program.",
    results: 154,
    bookmarks: 0,
    lastRun: "2026-02-11",
    isArchived: true,
  }),
];

/** RailTree CATALOG rows: name/type/results only; the rest is defaults. */
const OTHERS: [libId: string, lastRun: string, rows: [string, SearchType, number][]][] = [
  ["lib-sensors", "2026-08-09", [
    ["Sonar transducer arrays", "utility", 214],
    ["Hull-mounted pressure sensing", "utility", 178],
    ["Underwater acoustic modems", "utility", 156],
    ["Sensor fusion for wave estimation", "utility", 203],
    ["Corrosion-resistant sensor housings", "utility", 141],
  ]],
  ["lib-bottle", "2026-08-04", [
    ["Sport cap silhouettes — ornamental", "design", 132],
    ["Insulated bottle profiles — ornamental", "design", 168],
    ["Flip-lid hinge mechanisms", "utility", 190],
    ["Carafe & lid sets — ornamental", "design", 117],
  ]],
  ["lib-aquadyne", "2026-07-28", [
    ["AquaDyne new filings — monitor", "portfolio", 96],
    ["AquaDyne design registrations", "design", 64],
    ["Competitor foil patents — EU", "utility", 143],
    ["Litigation watch — foiling craft", "portfolio", 52],
  ]],
  ["lib-outboard", "2026-07-25", [
    ["Tiller-mount electric outboards", "utility", 221],
    ["Swappable battery skegs", "utility", 119],
    ["Outboard cowling designs — ornamental", "design", 98],
    ["Torqeedo — granted fleet", "portfolio", 310],
  ]],
  ["lib-docking", "2026-07-19", [
    ["Vision-guided berthing control", "utility", 187],
    ["Ultrasonic dock proximity arrays", "utility", 133],
    ["Mooring robot end-effectors", "utility", 92],
  ]],
  ["lib-coatings", "2026-07-12", [
    ["Foul-release silicone systems", "utility", 243],
    ["Graphene-doped gelcoats", "utility", 87],
    ["Recyclable hull laminates", "utility", 154],
  ]],
  ["lib-deck", "2026-07-03", [
    ["Cam cleat geometries", "utility", 108],
    ["Winch drive mechanisms", "utility", 167],
    ["Padeye placements — ornamental", "design", 74],
  ]],
  ["lib-hvac", "2026-06-26", [
    ["Seawater-loop chillers", "utility", 176],
    ["Galley refrigeration modules", "utility", 112],
  ]],
  ["lib-trailer", "2026-06-18", [
    ["Self-aligning bunk systems", "utility", 95],
    ["Powered trailer winches", "utility", 128],
  ]],
  ["lib-nav", "2026-06-05", [
    ["Chartplotter bezels — ornamental", "design", 84],
    ["Glass helm layouts — ornamental", "design", 76],
    ["MFD mounting arms", "utility", 121],
  ]],
  ["lib-stealth", "2026-05-22", [
    ["Decoupled motor mounts", "utility", 142],
    ["Anechoic hull tiles", "utility", 69],
  ]],
  ["lib-desal", "2026-05-09", [
    ["Energy-recovery RO pumps", "utility", 158],
    ["Compact watermaker skids", "utility", 104],
    ["Membrane fouling sensors", "utility", 88],
  ]],
  ["lib-jetdrive", "2026-04-30", [
    ["Axial-flow jet impellers", "utility", 201],
    ["Reverse bucket linkages", "utility", 116],
  ]],
];

const otherSearches: SearchRow[] = OTHERS.flatMap(([libId, lastRun, rows]) =>
  rows.map(([name, type, results], i) => {
    /* Stagger runs a few days apart below the library's updated date. */
    const runAt = new Date(
      Date.parse(`${lastRun}T00:00:00.000Z`) - i * 4 * 86_400_000
    ).toISOString();
    return search({
      id: `srch-${libId.replace("lib-", "")}-${i + 1}`,
      libId,
      name,
      type,
      results,
      lastRun: runAt.slice(0, 10),
    });
  })
);

export const searches: SearchRow[] = [...hydrofoil, ...otherSearches];
