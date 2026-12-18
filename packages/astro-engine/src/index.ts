/**
 * Pure TypeScript calculation engine (stub).
 * Phase 1 math = DOB-only (Western completed years, weekday, lucky via astro-rules).
 * Birth time / city are out of scope for Phase 1 math even if collected optionally.
 */

export type DobParts = {
  day: number;
  month: number;
  year: number;
};

/** Placeholder — real weekday/age/lucky logic lands in M2. */
export function stubEngineReady(): true {
  return true;
}
