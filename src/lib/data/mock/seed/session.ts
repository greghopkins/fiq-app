import type { AccountOverview, Pins, Session } from "../../contracts";
import { SAM } from "./people";

/*
 * Identity from AccountMenu.dc.html; plan/usage/invoices from
 * fiq-07-account.dc.html. Org name is invented (no prototype declares one).
 */

export const session: Session = {
  user: {
    id: SAM.id,
    displayName: SAM.displayName,
    email: "sam@hopkins.house",
    initials: "SH",
  },
  org: { id: "org-hopkins", name: "Hopkins House IP" },
  plan: "Platform · Pay as you go",
  roles: ["admin"],
  entitlements: [
    "utility_patent_search",
    "design_patent_search",
    "portfolio_search",
    "research_agent",
    "connected_apps",
  ],
  status: "active",
  notifications: [
    {
      id: "ntf-1",
      text: "Refresh finished — Compact hydrofoil propulsion unit · 412 results",
      read: false,
      at: "2026-08-12T00:00:00.000Z",
    },
  ],
};

export const accountOverview: AccountOverview = {
  plan: "Platform · Pay as you go",
  seats: { used: 5, limit: 0 },
  usageByCapability: [
    { capability: "utility_patent_search", label: "Utility searches", used: 41 },
    { capability: "design_patent_search", label: "Design searches", used: 22 },
    { capability: "research_agent", label: "Research reports", used: 15 },
    { capability: "portfolio_search", label: "Portfolio analyses", used: 8 },
    { capability: "novelty_check", label: "Novelty checks", used: 6 },
    { capability: "connected_apps", label: "Connected Apps", used: 312 },
  ],
  billingAttention: false,
  invoicesPreview: [
    { id: "inv-2026-07", date: "2026-07-23", amount: "$588.00", status: "Paid" },
    { id: "inv-2026-06", date: "2026-06-23", amount: "$433.00", status: "Paid" },
    { id: "inv-2026-05", date: "2026-05-23", amount: "$226.00", status: "Paid" },
  ],
};

/** fiq-01's pins fallback, mapped to seed ids (same order). */
export const defaultPins: Pins = {
  libs: ["lib-hydrofoil", "lib-aquadyne"],
  searches: [
    "srch-hf-01", // Compact hydrofoil propulsion unit
    "srch-hf-03", // Foil pod housing — ornamental
    "srch-hf-02", // Ride-height control & foil trim
    "srch-hf-04", // AquaDyne Marine — granted fleet
    "srch-hf-06", // Submerged motor cooling loops
    "srch-hf-07", // Quick-swap pod couplings
  ],
};
