import { z } from "zod";

/** Broadcast on every pin change — the same seam the prototypes use. */
export const PINS_CHANGED_EVENT = "fiq-pins-changed";

/** API-CHANGES #11 — localStorage v1 (key `fiq-pins`), HTTP later. */
export const pinsSchema = z.object({
  libs: z.array(z.string()).default([]),
  searches: z.array(z.string()).default([]),
});
export type Pins = z.infer<typeof pinsSchema>;

export const prefsSchema = z.object({
  /** "Only show pinned" rail toggle — DEFAULT ON. */
  pinnedOnly: z.boolean().default(true),
  railCollapsed: z.boolean().default(false),
});
export type Prefs = z.infer<typeof prefsSchema>;

export interface PrefsApi {
  getPins(): Promise<Pins>;
  setPins(p: Pins): Promise<void>;
  getPrefs(): Promise<Prefs>;
  setPrefs(p: Partial<Prefs>): Promise<void>;
}
