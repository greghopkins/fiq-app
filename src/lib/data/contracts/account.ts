import { z } from "zod";

/** API-CHANGES #8 — one call renders the single-screen account overview. */
export const accountOverviewSchema = z.object({
  plan: z.string(),
  seats: z.object({
    used: z.number().int().nonnegative(),
    /** 0 = unlimited ("Seats are free — you pay per task"). */
    limit: z.number().int().nonnegative(),
  }),
  usageByCapability: z.array(
    z.object({
      capability: z.string(),
      label: z.string(),
      used: z.number().int().nonnegative(),
    })
  ),
  billingAttention: z.boolean(),
  invoicesPreview: z.array(
    z.object({
      id: z.string(),
      date: z.string(),
      amount: z.string(),
      status: z.string(),
    })
  ),
});
export type AccountOverview = z.infer<typeof accountOverviewSchema>;

/** Deferred page; contract now (README §Launch scope). */
export interface AccountApi {
  overview(): Promise<AccountOverview>;
}
