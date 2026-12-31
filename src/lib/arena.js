/*
 * Arena data. SAMPLE ONLY for now: these players are not real.
 * Later, only loadArena changes, to read from Supabase.
 */
import { TIERS } from './constants.js';

export const IS_SAMPLE = true;

const COUNTS = [42, 25, 14, 9, 5, 2];

export async function loadArena() {
  return TIERS.map((t, tier) => ({
    total: COUNTS[tier] ?? 0,
    top: Array.from({ length: Math.min(5, COUNTS[tier] ?? 0) }, (_, i) => ({
      id: `sample-${tier}-${i}`,
      name: `Sample Hero ${i + 1}`,
      level: t.minLevel + 4 - i,
      weekXP: 900 - i * 130 + tier * 60,
    })),
  }));
}
