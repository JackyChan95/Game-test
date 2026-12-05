import { BALANCE } from '../content/balance';
import { almanacTotal } from './almanac';
import { milestoneCount } from './milestones';
import { restorationTotals } from './restorations';
import type { GameState } from './types';

// Endless: with the Lamp lit, Winter Rest no longer clears the glasshouse.
// A share of every plant overwinters (its milestones come with it, since they
// follow the count), and town projects can keep plant care and the mended
// panes too. Of what overwinters, a growing number are established and don't
// raise prices (see establishedCount), so the garden keeps growing past where
// prices used to stop it: about 25 more of every plant each Year, if enough
// of it comes through. Years 1–4 always start over.

/** The share that overwinters by itself: the base, plus a little more for every Year it has. */
export function overwinterBasePct(state: Partial<Pick<GameState, 'overwinterFrom' | 'year'>>): number {
  const O = BALANCE.overwinter;
  const from = state.overwinterFrom ?? 0;
  return O.basePct + (from ? O.perYearPct * Math.max(0, (state.year ?? 0) - from) : 0);
}

/** The share of every plant that overwinters, 0–1 (0 before Endless). */
export function overwinterShare(state: Pick<GameState, 'features' | 'restorations' | 'almanac'> & Partial<Pick<GameState, 'overwinterFrom' | 'year'>>): number {
  if (!state.features.endless) return 0;
  const pct = overwinterBasePct(state) + restorationTotals(state).overwinterPct + almanacTotal(state, 'overwinterPct');
  return Math.min(1, pct / 100);
}

export interface OverwinterPlan {
  share: number;
  /** What stays of each plant. */
  plants: Record<string, number>;
  /** Plant care ranks stay. */
  care: boolean;
  /** Mend the Panes and the tools stay. */
  tools: boolean;
}

/** What tonight's Winter Rest would leave in the glasshouse. */
export function overwinterPlan(state: GameState): OverwinterPlan {
  const share = overwinterShare(state);
  const plants: Record<string, number> = {};
  if (share > 0) {
    for (const [id, n] of Object.entries(state.plants)) {
      const kept = Math.floor((n ?? 0) * share + 1e-9);
      if (kept > 0) plants[id] = kept;
    }
  }
  const town = restorationTotals(state);
  return { share, plants, care: share > 0 && town.keepCare > 0, tools: share > 0 && town.keepTools > 0 };
}

/** Apply a plan at Winter Rest: plants (and their milestones), and any upgrades that stay. */
export function applyOverwinter(state: GameState, plan: OverwinterPlan): void {
  state.plants = { ...plan.plants };
  // What came through can be established (see establishedCount).
  state.overwintered = { ...plan.plants };
  // Milestone Petals are paid again for milestones past what stayed, as in any new Year.
  state.milestones = Object.fromEntries(Object.entries(plan.plants).map(([id, n]) => [id, milestoneCount(n)]));
  const upgrades: Record<string, true> = {};
  for (const id of Object.keys(state.upgrades)) {
    const care = id.startsWith('care-');
    if ((care && plan.care) || (!care && plan.tools)) upgrades[id] = true;
  }
  state.upgrades = upgrades;
}
