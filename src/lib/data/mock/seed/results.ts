import type {
  Aggregates,
  ClusteringMeta,
  ResultRow,
} from "../../contracts";

/*
 * Result rows verbatim from fiq-04 (utility), fiq-05 (design), and fiq-10
 * (portfolio — same corpus as fiq-04 but with AquaDyne-family assignees).
 * priorityDate ≈ filed date (the prototypes only declare filed/published).
 * Ranks follow score descending. Bookmarked rows are the prototypes' initial
 * state: rows 1 & 5 in both tables; nine cards in the design grid.
 */

export const GROUPS = {
  "Pod drivetrains": "grp-pod",
  "Foil actuation & trim": "grp-actuation",
  "Ride control": "grp-ride",
  "Thermal & sealing": "grp-thermal",
  "Cavitation control": "grp-cavitation",
  "Struts & fairings": "grp-struts",
  "Hybrid drives": "grp-hybrid",
  "Materials & coatings": "grp-materials",
} as const;
type GroupName = keyof typeof GROUPS;

export interface UtilitySpec {
  ucid: string;
  title: string;
  assignee: string;
  filed: string;
  published: string;
  score: number; // prototype 0–1
  group: GroupName;
  country: string;
  status: string;
  ipcs: string[];
  abstract: string;
  match: string;
  alike: string;
  differs: string;
}

/** fiq-04 `patents` + its `cmp()` map, in prototype id order (1–12). */
export const UTILITY: UtilitySpec[] = [
  {
    ucid: "US 11,842,301 B2",
    title: "Retractable hydrofoil assembly with integrated electric pod drive",
    assignee: "AquaDyne Marine",
    filed: "2021-03-12",
    published: "2023-12-01",
    score: 0.94,
    group: "Pod drivetrains",
    country: "US",
    status: "Granted · Active",
    ipcs: ["B63B 1/28", "B63H 21/17", "H02K 5/12"],
    abstract:
      "A hydrofoil drive unit in which an electric motor, epicyclic reduction and contra-rotating propulsor are packaged in a submerged pod at the end of a retractable strut. A sealed coolant loop couples the motor casing to ambient water, and the strut raceway carries power and coolant without flexible service loops.",
    match:
      "Shares your core combination: retractable strut + in-pod motor/gearbox + water-coupled thermal path. Diverges on the propulsor (contra-rotating vs. your single prop) — claim 1's coolant raceway overlaps your sealing emphasis.",
    alike: "Retractable strut, in-pod motor + reduction, water-coupled cooling",
    differs: "Contra-rotating propulsor vs. your single prop; vapor-phase coolant loop",
  },
  {
    ucid: "EP 4,188,220 A1",
    title: "Foil trim actuator with fail-safe retraction",
    assignee: "Nautel Systems",
    filed: "2022-06-30",
    published: "2023-05-17",
    score: 0.91,
    group: "Foil actuation & trim",
    country: "EP",
    status: "Pending",
    ipcs: ["B63B 1/24", "F15B 20/00"],
    abstract:
      "An electro-hydraulic trim actuator for hydrofoil control surfaces with a spring-loaded fail-safe that retracts the foil on power loss.",
    match:
      "Overlaps your trim-control periphery; the fail-safe retraction mirrors your stowing mechanism language.",
    alike: "Fail-safe foil retraction mirrors your stowing mechanism",
    differs: "Electro-hydraulic actuation; no drivetrain or thermal claims",
  },
  {
    ucid: "WO 2024/102938 A1",
    title: "Contra-rotating propulsor with shared epicyclic reduction",
    assignee: "HelioCraft Propulsion",
    filed: "2023-11-02",
    published: "2024-05-16",
    score: 0.89,
    group: "Pod drivetrains",
    country: "WO",
    status: "PCT · Pending",
    ipcs: ["B63H 5/10", "F16H 1/28"],
    abstract:
      "A propulsor in which two contra-rotating propellers are driven from one motor through a shared epicyclic stage, halving shaft-seal count.",
    match:
      "Strong overlap on the reduction architecture; silent on retraction and thermal paths.",
    alike: "Shared epicyclic reduction, halved shaft-seal count",
    differs: "Silent on retraction and thermal path — propulsor only",
  },
  {
    ucid: "US 2023/0159143 A1",
    title: "Active ride-height regulation for hydrofoil craft",
    assignee: "Bluewater Robotics",
    filed: "2021-11-19",
    published: "2023-05-25",
    score: 0.77,
    group: "Ride control",
    country: "US",
    status: "Pending",
    ipcs: ["B63B 1/28", "G05D 1/08"],
    abstract:
      "Closed-loop ride-height control fusing hull-mounted height sensors with foil flap actuation.",
    match:
      "Adjacent system claim — relevant as combination art for your control electronics.",
    alike: "Closed-loop ride-height control with foil flap actuation",
    differs: "System-level control claim; no pod, drivetrain, or sealing",
  },
  {
    ucid: "US 11,701,922 B1",
    title: "Sealed thermal path for submerged motor housings",
    assignee: "AquaDyne Marine",
    filed: "2020-08-04",
    published: "2023-07-18",
    score: 0.87,
    group: "Thermal & sealing",
    country: "US",
    status: "Granted · Active",
    ipcs: ["H02K 5/12", "H02K 9/19"],
    abstract:
      "A conformal coolant jacket for submerged electric machines with a single-penetration manifold.",
    match:
      "Directly overlaps your sealing/thermal emphasis — closest art on the coolant manifold.",
    alike: "Conformal coolant jacket, single-penetration manifold",
    differs: "Stationary machine mounting; no retraction or strut raceway",
  },
  {
    ucid: "JP 2022-178401 A",
    title: "Hydrofoil craft with retractable strut fairing",
    assignee: "Kaisei Heavy Industries",
    filed: "2021-05-27",
    published: "2022-12-01",
    score: 0.74,
    group: "Struts & fairings",
    country: "JP",
    status: "Pending",
    ipcs: ["B63B 1/26"],
    abstract:
      "A fairing that closes the hull aperture when the strut retracts, reducing drag in displacement mode.",
    match: "Peripheral — packaging art around your retraction envelope.",
    alike: "Retraction envelope and hull-aperture packaging",
    differs: "Fairing-only claims; no propulsion or thermal content",
  },
  {
    ucid: "US 10,988,222 B2",
    title: "Ventilated foil section for cavitation suppression",
    assignee: "Meridian Foils",
    filed: "2019-02-11",
    published: "2021-04-27",
    score: 0.71,
    group: "Cavitation control",
    country: "US",
    status: "Granted · Active",
    ipcs: ["B63B 1/34"],
    abstract:
      "Passive ventilation channels along the suction face delay cavitation onset at high loading.",
    match: "Relevant to your cavitation secondary claims only.",
    alike: "Cavitation suppression on the suction face",
    differs: "Passive ventilation vs. your active section shaping",
  },
  {
    ucid: "CN 115,891,301 A",
    title: "Integrated waterjet-foil hybrid drive",
    assignee: "Shenhai Dynamics",
    filed: "2022-09-15",
    published: "2023-04-07",
    score: 0.58,
    group: "Hybrid drives",
    country: "CN",
    status: "Pending",
    ipcs: ["B63H 11/08"],
    abstract:
      "A hybrid drive combining a waterjet in displacement mode with foil-borne pod drive at speed.",
    match: "Different architecture; cited for the mode-switching drivetrain only.",
    alike: "Foil-borne pod drive at speed",
    differs: "Hybrid waterjet architecture; mode-switching drivetrain",
  },
  {
    ucid: "EP 3,992,072 B1",
    title: "Fault-tolerant actuator network for marine control surfaces",
    assignee: "Nautel Systems",
    filed: "2020-10-30",
    published: "2023-02-22",
    score: 0.69,
    group: "Foil actuation & trim",
    country: "EP",
    status: "Granted · Active",
    ipcs: ["G05D 1/08", "B63B 79/10"],
    abstract:
      "A redundant CAN-based actuator network with graceful degradation for foil control surfaces.",
    match: "Combination art for your redundancy dependent claims.",
    alike: "Redundant actuator network, graceful degradation",
    differs: "Network topology claims only; combination art for dependents",
  },
  {
    ucid: "US 11,318,997 B2",
    title: "Modular strut with quick-swap propulsion pod",
    assignee: "AquaDyne Marine",
    filed: "2019-12-06",
    published: "2022-05-03",
    score: 0.85,
    group: "Pod drivetrains",
    country: "US",
    status: "Granted · Active",
    ipcs: ["B63H 21/30", "B63B 1/28"],
    abstract:
      "A strut-pod interface with blind-mate power and coolant couplings for dockside pod exchange.",
    match: "The blind-mate coolant coupling reads on your serviceability claims.",
    alike: "Blind-mate power + coolant couplings at strut-pod interface",
    differs: "Dockside serviceability focus; no integrated reduction claims",
  },
  {
    ucid: "KR 10-2023-0112456 A",
    title: "Anti-fouling coating for foil surfaces",
    assignee: "Haeyang Tech",
    filed: "2022-01-21",
    published: "2023-08-02",
    score: 0.52,
    group: "Materials & coatings",
    country: "KR",
    status: "Pending",
    ipcs: ["C09D 5/16"],
    abstract:
      "A silicone-epoxy anti-fouling coating tuned for high-shear foil surfaces.",
    match: "Low relevance — materials art outside your claim set.",
    alike: "High-shear foil surface treatment",
    differs: "Coating chemistry only — outside your claim set",
  },
  {
    ucid: "US 2024/0025512 A1",
    title: "Height sensor fusion using hull lidar and pressure taps",
    assignee: "Bluewater Robotics",
    filed: "2022-07-14",
    published: "2024-01-25",
    score: 0.73,
    group: "Ride control",
    country: "US",
    status: "Pending",
    ipcs: ["G01S 17/88", "B63B 79/15"],
    abstract:
      "Sensor fusion of downward lidar and distributed pressure taps for wave-aware height estimation.",
    match: "Cites result #1; adjacent to your control periphery.",
    alike: "Wave-aware height estimation feeding foil control",
    differs: "Sensor-fusion claims; no propulsion hardware",
  },
];

/** fiq-10 assignee overrides by prototype id (1-based; rest keep fiq-04's). */
export const PORTFOLIO_ASSIGNEES: Record<number, string> = {
  2: "AquaDyne Propulsion GmbH",
  3: "AD Marine KK",
  4: "AquaDyne Marine",
  6: "AD Marine KK",
  7: "AD Foils Ltd",
  8: "AquaDyne Propulsion GmbH",
  9: "AquaDyne Propulsion GmbH",
  11: "AD Foils Ltd",
  12: "AquaDyne Marine",
};

const BOOKMARKED_TABLE_IDS = new Set([1, 5]);

function utilityRows(opts: { portfolio: boolean }): ResultRow[] {
  const byScoreDesc = UTILITY.map((spec, i) => ({ spec, protoId: i + 1 }))
    .slice()
    .sort((a, b) => b.spec.score - a.spec.score);
  const rankByProtoId = new Map(byScoreDesc.map((e, i) => [e.protoId, i + 1]));

  return UTILITY.map((spec, i) => {
    const protoId = i + 1;
    return {
      ucid: spec.ucid,
      rank: rankByProtoId.get(protoId)!,
      title: spec.title,
      assignee: opts.portfolio
        ? (PORTFOLIO_ASSIGNEES[protoId] ?? spec.assignee)
        : spec.assignee,
      priorityDate: spec.filed,
      filedDate: spec.filed,
      jurisdiction: spec.country,
      ipc: spec.ipcs,
      publicationType: spec.status.startsWith("Granted") ? "grant" : "application",
      legalStatus: spec.status,
      similarity: Math.round(spec.score * 100),
      groupId: GROUPS[spec.group],
      groupName: spec.group,
      bookmarked: BOOKMARKED_TABLE_IDS.has(protoId),
      thumbnailUrl: null,
      figureLabel: null,
      /* Portfolio searches have no invention description to compare against. */
      comparison: opts.portfolio ? null : { alike: spec.alike, differs: spec.differs },
    };
  });
}

export interface DesignSpec {
  ucid: string;
  title: string;
  assignee: string;
  pub: string;
  score: number;
  kind: "US · S" | "RCD" | "JP";
  status: string;
  loc: string;
  fig: string;
}

/** fiq-05 `designs`, in prototype order (already score-descending). */
export const DESIGN: DesignSpec[] = [
  { ucid: "US D961,870 S", title: "Propulsion pod for watercraft", assignee: "Bluewater Robotics", pub: "2023-02-14", score: 0.96, kind: "US · S", status: "Active", loc: "12-06", fig: "FIG. 1 — perspective" },
  { ucid: "EM 008234567-0001", title: "Drive nacelle for boats", assignee: "AquaDyne Marine", pub: "2022-11-03", score: 0.93, kind: "RCD", status: "Active", loc: "12-06", fig: "View 1 — side" },
  { ucid: "US D948,112 S", title: "Hydrofoil strut and pod", assignee: "HelioCraft Propulsion", pub: "2022-04-05", score: 0.91, kind: "US · S", status: "Active", loc: "12-06", fig: "FIG. 2 — front" },
  { ucid: "JP D1,712,448 S", title: "Outboard drive housing", assignee: "Kaisei Heavy Industries", pub: "2021-09-27", score: 0.88, kind: "JP", status: "Active", loc: "15-01", fig: "図1 — 斜視図" },
  { ucid: "US D975,233 S", title: "Marine thruster nacelle", assignee: "Nautel Systems", pub: "2023-01-10", score: 0.86, kind: "US · S", status: "Active", loc: "12-06", fig: "FIG. 1 — perspective" },
  { ucid: "EM 007911224-0003", title: "Propeller housing", assignee: "Meridian Foils", pub: "2021-06-18", score: 0.84, kind: "RCD", status: "Expired", loc: "15-01", fig: "View 3 — rear" },
  { ucid: "US D912,304 S", title: "Underwater propulsion unit", assignee: "Shenhai Dynamics", pub: "2021-03-02", score: 0.82, kind: "US · S", status: "Active", loc: "12-06", fig: "FIG. 4 — bottom" },
  { ucid: "EM 008640021-0001", title: "Foil-borne drive pod", assignee: "Nordfjord Marin AB", pub: "2023-08-22", score: 0.8, kind: "RCD", status: "Active", loc: "12-06", fig: "View 1 — perspective" },
  { ucid: "US D1,002,345 S", title: "Electric outboard cowling", assignee: "VoltMar Inc.", pub: "2023-10-31", score: 0.78, kind: "US · S", status: "Active", loc: "15-01", fig: "FIG. 1 — perspective" },
  { ucid: "JP D1,698,072 S", title: "Watercraft propeller guard", assignee: "Kaisei Heavy Industries", pub: "2020-12-14", score: 0.74, kind: "JP", status: "Expired", loc: "12-06", fig: "図2 — 正面図" },
  { ucid: "US D989,041 S", title: "Trolling motor head", assignee: "LakeRunner Co.", pub: "2023-06-06", score: 0.71, kind: "US · S", status: "Active", loc: "15-01", fig: "FIG. 3 — side" },
  { ucid: "EM 008102117-0002", title: "Stern drive fairing", assignee: "AquaDyne Marine", pub: "2022-02-09", score: 0.69, kind: "RCD", status: "Active", loc: "12-06", fig: "View 2 — side" },
  { ucid: "US D905,610 S", title: "Jet drive nozzle", assignee: "Shenhai Dynamics", pub: "2020-08-25", score: 0.66, kind: "US · S", status: "Expired", loc: "15-01", fig: "FIG. 1 — perspective" },
  { ucid: "US D1,014,882 S", title: "Hydrofoil wing with winglets", assignee: "Meridian Foils", pub: "2024-01-16", score: 0.64, kind: "US · S", status: "Active", loc: "12-06", fig: "FIG. 2 — plan" },
  { ucid: "EM 008533998-0001", title: "Watercraft mast and pod set", assignee: "Nordfjord Marin AB", pub: "2023-04-11", score: 0.61, kind: "RCD", status: "Pending", loc: "12-06", fig: "View 1 — set" },
];

const BOOKMARKED_DESIGN_IDS = new Set([1, 3, 4, 7, 9, 11, 12, 14, 15]);
export const DESIGN_JURISDICTION = { "US · S": "US", RCD: "EM", JP: "JP" } as const;

const designRows: ResultRow[] = DESIGN.map((d, i) => ({
  ucid: d.ucid,
  rank: i + 1,
  title: d.title,
  assignee: d.assignee,
  priorityDate: d.pub,
  filedDate: null,
  jurisdiction: DESIGN_JURISDICTION[d.kind],
  ipc: [d.loc],
  publicationType: d.status === "Pending" ? "application" : "grant",
  legalStatus: d.status,
  similarity: Math.round(d.score * 100),
  groupId: null,
  groupName: null,
  bookmarked: BOOKMARKED_DESIGN_IDS.has(i + 1),
  thumbnailUrl: null,
  figureLabel: d.fig,
  comparison: null,
}));

export const resultsBySearch: Record<string, ResultRow[]> = {
  "srch-hf-01": utilityRows({ portfolio: false }),
  "srch-hf-03": designRows,
  "srch-hf-04": utilityRows({ portfolio: true }),
};

/** fiq-04/fiq-10 `groups` — identical in both files (avgScore = score×100). */
const hydrofoilGroups: ClusteringMeta = {
  status: "complete",
  groupCount: 8,
  ungroupedCount: 134,
  groups: [
    { id: "grp-pod", name: "Pod drivetrains", description: "In-pod motor + reduction packaging, strut integration, serviceability.", count: 61, avgScore: 86, color: "#2278B5" },
    { id: "grp-actuation", name: "Foil actuation & trim", description: "Flap and trim actuators, fail-safe retraction, actuation networks.", count: 48, avgScore: 79, color: "#46C0EC" },
    { id: "grp-ride", name: "Ride control", description: "Height sensing, wave-aware estimation, closed-loop foil control.", count: 39, avgScore: 74, color: "#24397A" },
    { id: "grp-thermal", name: "Thermal & sealing", description: "Coolant loops, shaft seals, submerged-machine thermal paths.", count: 33, avgScore: 71, color: "#0891B2" },
    { id: "grp-cavitation", name: "Cavitation control", description: "Ventilated sections, micro-textures, cavitation-onset delay.", count: 29, avgScore: 66, color: "#3699BE" },
    { id: "grp-struts", name: "Struts & fairings", description: "Retraction kinematics, hull apertures, drag-reducing fairings.", count: 27, avgScore: 62, color: "#6D28D9" },
    { id: "grp-hybrid", name: "Hybrid drives", description: "Waterjet/foil mode switching, dual-mode drivetrains.", count: 22, avgScore: 55, color: "#64748B" },
    { id: "grp-materials", name: "Materials & coatings", description: "Foil laminates, anti-fouling and erosion coatings.", count: 19, avgScore: 49, color: "#94A3B8" },
  ],
};

export const clusteringBySearch: Record<string, ClusteringMeta> = {
  "srch-hf-01": hydrofoilGroups,
  "srch-hf-04": hydrofoilGroups,
  /* fiq-02 marks "Ride-height control & foil trim" as grouping-in-progress. */
  "srch-hf-02": { status: "running", groupCount: 0, ungroupedCount: 0, groups: [] },
};

/** Shared by fiq-04 and fiq-10 (identical `countryAgg`/`years`/treemap). */
const jurisdictions = [
  { code: "US", count: 182 },
  { code: "EP", count: 84 },
  { code: "WO", count: 56 },
  { code: "JP", count: 38 },
  { code: "CN", count: 31 },
  { code: "KR", count: 21 },
];

const years = [
  { year: 2016, high: 2, medium: 5, low: 4 },
  { year: 2017, high: 3, medium: 6, low: 5 },
  { year: 2018, high: 4, medium: 8, low: 6 },
  { year: 2019, high: 6, medium: 10, low: 7 },
  { year: 2020, high: 8, medium: 12, low: 8 },
  { year: 2021, high: 12, medium: 15, low: 9 },
  { year: 2022, high: 15, medium: 17, low: 10 },
  { year: 2023, high: 18, medium: 16, low: 9 },
  { year: 2024, high: 14, medium: 12, low: 7 },
  { year: 2025, high: 7, medium: 6, low: 3 },
];

/* Treemap: counts + labels verbatim except G05D, whose count the prototype
 * omits (box size implies ~18; "83 further subclasses hold ≤ 12 each"). */
const ipc = [
  { code: "B63B", count: 148, label: "Hulls & foils" },
  { code: "B63H", count: 96, label: "Propulsion" },
  { code: "H02K", count: 54, label: "Dynamo-electric machines" },
  { code: "F03B", count: 31, label: "Hydraulic machines" },
  { code: "G05D", count: 18, label: "Systems control" },
];

export const aggregatesBySearch: Record<string, Aggregates> = {
  "srch-hf-01": {
    assignees: [
      { name: "AquaDyne Marine", count: 38, color: "#46C0EC" },
      { name: "Nautel Systems", count: 24, color: "#24397A" },
      { name: "Bluewater Robotics", count: 19, color: "#3699BE" },
      { name: "HelioCraft Propulsion", count: 14, color: "#6D28D9" },
      { name: "Meridian Foils", count: 11, color: "#0891B2" },
      { name: "Kaisei Heavy Industries", count: 9, color: "#64748B" },
    ],
    jurisdictions,
    years,
    ipc,
  },
  "srch-hf-04": {
    assignees: [
      { name: "AquaDyne Marine", count: 412, color: "#46C0EC" },
      { name: "AquaDyne Propulsion GmbH", count: 128, color: "#24397A" },
      { name: "AD Marine KK", count: 64, color: "#5EEAD4" },
      { name: "AD Foils Ltd", count: 36, color: "#94A3B8" },
    ],
    jurisdictions,
    years,
    ipc,
  },
};
