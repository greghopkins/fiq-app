import { z } from "zod";

/** Entitlement claims mirror today's WorkOS claims (API-CHANGES §Non-goals). */
export const ENTITLEMENTS = [
  "utility_patent_search",
  "design_patent_search",
  "portfolio_search",
  "research_agent",
  "connected_apps",
] as const;

export const entitlementSchema = z.enum(ENTITLEMENTS);
export type Entitlement = z.infer<typeof entitlementSchema>;

export const sessionStatusSchema = z.enum(["active", "noaccess", "suspended"]);
export type SessionStatus = z.infer<typeof sessionStatusSchema>;

export const notificationSchema = z.object({
  id: z.string(),
  text: z.string(),
  read: z.boolean(),
  at: z.string(), // ISO datetime
});
export type Notification = z.infer<typeof notificationSchema>;

export const sessionSchema = z.object({
  user: z.object({
    id: z.string(),
    displayName: z.string(),
    email: z.string(),
    initials: z.string(),
  }),
  org: z.object({
    id: z.string(),
    name: z.string(),
  }),
  plan: z.string(),
  roles: z.array(z.enum(["member", "admin", "platform_admin"])),
  entitlements: z.array(entitlementSchema),
  status: sessionStatusSchema,
  /** Notifications surface inside the account menu (no bell in the chrome). */
  notifications: z.array(notificationSchema),
});
export type Session = z.infer<typeof sessionSchema>;

export interface SessionApi {
  /** Mock: scenario-driven (no-entitlement / noaccess / suspended). */
  getSession(): Promise<Session>;
}
