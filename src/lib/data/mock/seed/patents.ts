import type { PatentOverview, PatentSection } from "../../contracts";
import { DESIGN, DESIGN_JURISDICTION, GROUPS, UTILITY } from "./results";

/*
 * Patent overviews for every seeded row. Utility fields come verbatim from
 * fiq-04 (abstract, match rationale, comparison). Design abstracts are the
 * standard ornamental formula (invented — fiq-05 ships no abstracts).
 * Drawings are placeholder art (public/assets/no-image.svg) matching the
 * prototypes' declared sheet counts: 6 for the anchor patent, 4 elsewhere.
 */

const PLACEHOLDER = "/assets/no-image.svg";

const utilityOverviews: PatentOverview[] = UTILITY.map((p) => ({
  ucid: p.ucid,
  title: p.title,
  abstract: p.abstract,
  assignee: p.assignee,
  priorityDate: p.filed,
  filedDate: p.filed,
  publishedDate: p.published,
  jurisdiction: p.country,
  publicationType: p.status.startsWith("Granted") ? "grant" : "application",
  legalStatus: p.status,
  ipc: p.ipcs,
  groupId: GROUPS[p.group],
  groupName: p.group,
  similarity: Math.round(p.score * 100),
  matchRationale: p.match,
  comparison: { alike: p.alike, differs: p.differs },
  drawings: Array<string>(p.ucid === "US 11,842,301 B2" ? 6 : 4).fill(PLACEHOLDER),
  externalUrl: null,
}));

const designOverviews: PatentOverview[] = DESIGN.map((d) => ({
  ucid: d.ucid,
  title: d.title,
  abstract: `The ornamental design for a ${d.title.toLowerCase()}, as shown and described.`,
  assignee: d.assignee,
  priorityDate: d.pub,
  filedDate: null,
  publishedDate: d.pub,
  jurisdiction: DESIGN_JURISDICTION[d.kind],
  publicationType: d.status === "Pending" ? "application" : "grant",
  legalStatus: d.status,
  ipc: [d.loc],
  groupId: null,
  groupName: null,
  similarity: Math.round(d.score * 100),
  matchRationale: null,
  comparison: null,
  drawings: Array<string>(4).fill(PLACEHOLDER),
  externalUrl: null,
}));

export const patents: Record<string, PatentOverview> = Object.fromEntries(
  [...utilityOverviews, ...designOverviews].map((p) => [p.ucid, p])
);

/*
 * Explicit drawer sections for the anchor patent (the fiq-04 reading pane is
 * authored for US 11,842,301 B2). Everything else synthesizes on demand.
 * Claim texts are plain — the prototype's <mark> highlights are presentation,
 * re-derived in M6 from the invention description.
 */
export const patentSections: Record<string, PatentSection[]> = {
  "US 11,842,301 B2": [
    {
      ucid: "US 11,842,301 B2",
      section: "claims",
      totalCount: 18,
      independentCount: 2,
      claims: [
        {
          number: 1,
          text: "A marine propulsion apparatus comprising: a strut retractable relative to a hull; a pod fixed to a distal end of the strut, the pod housing an electric motor and a reduction gearbox on a common shaft line; and a sealed coolant loop thermally coupling the motor casing to ambient water, wherein the strut defines a raceway for coolant and power conduits.",
        },
        {
          number: 2,
          text: "The apparatus of claim 1, wherein the propulsor comprises contra-rotating propellers driven through an epicyclic stage.",
        },
        {
          number: 3,
          text: "The apparatus of claim 1, wherein the raceway includes a fail-safe retraction spring biasing the strut toward a stowed position.",
        },
      ],
    },
    {
      ucid: "US 11,842,301 B2",
      section: "description",
      paragraphs: [
        "FIELD OF THE INVENTION\nThe present disclosure relates to marine propulsion, and more particularly to retractable hydrofoil drive units in which an electric machine and its reduction stage are packaged within a submerged pod.",
        "BACKGROUND\nHydrofoil craft reduce wetted-surface drag by lifting the hull clear of the water at speed. Existing pod drives suffer from limited thermal headroom because the motor casing is isolated from ambient water by elastomeric seals… a sealed coolant loop thermally coupling the casing to ambient water avoids the compromise.",
        "SUMMARY\nIn one aspect, a strut defines an internal raceway carrying both power conduits and coolant lines, permitting full retraction without flexible service loops…",
      ],
    },
    {
      ucid: "US 11,842,301 B2",
      section: "family",
      members: [
        {
          ucid: "US 11,842,301 B2",
          jurisdiction: "US",
          kind: "Granted · this record",
          date: "2021-03-12",
        },
        {
          ucid: "EP 4,022,183 B1",
          jurisdiction: "EP",
          kind: "Granted · EPO validation ×7",
          date: "2023-08-09",
        },
        {
          ucid: "JP 7,318,996 B2",
          jurisdiction: "JP",
          kind: "Granted",
          date: "2023-07-25",
        },
        {
          ucid: "WO 2021/188432 A1",
          jurisdiction: "WO",
          kind: "PCT parent",
          date: "2021-09-23",
        },
      ],
    },
    {
      ucid: "US 11,842,301 B2",
      section: "citations",
      totalCited: 12,
      totalCitedBy: 7,
      cited: ["US 9,821,896 B2", "US 10,102,414 B1", "EP 3,205,573 A1"],
      citedBy: ["US 2024/0025512 A1", "CN 117,082,110 A"],
    },
  ],
};
