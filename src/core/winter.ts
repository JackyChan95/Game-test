import { BALANCE } from '../content/balance';
import { almanacTotal } from './almanac';
import { conditionSeedMult } from './conditions';
import { restorationTotals } from './restorations';
import { grantFirst } from './firsts';
import { applyOverwinter, overwinterPlan } from './overwinter';
import { seasonGoal } from './seasons';
import type { GameState } from './types';

export function canWinterRest(state: GameState): boolean {
  return state.season === 'winter' && state.fairDone;
}

/** Seeds = floor(factor × (Glow earned this Year ÷ this Year's Winter goal)^exponent). The spec's exponent is ½. */
export function seedsForRest(state: GameState): number {
  const goal = seasonGoal(state, state.year, 'winter');
  if (goal <= 0) return 0;
  return Math.floor(BALANCE.winterRest.seedsFactor * Math.pow(Math.max(0, state.glowThisYear) / goal, BALANCE.winterRest.seedsExponent) * conditionSeedMult(state) * (1 + restorationTotals(state).seedPct / 100));
}

/** Unfloored, for the sim's "Seeds per minute peaks" rule. */
export function seedsRaw(state: GameState): number {
  const goal = seasonGoal(state, state.year, 'winter');
  return BALANCE.winterRest.seedsFactor * Math.pow(Math.max(0, state.glowThisYear) / goal, BALANCE.winterRest.seedsExponent) * conditionSeedMult(state) * (1 + restorationTotals(state).seedPct / 100);
}

/**
 * Put the glasshouse to bed. Resets Glow, plants, upgrades and the season;
 * keeps keepsakes, Petals, Stamps, Seeds, the Almanac, story progress and the
 * Lamp Rose. In Endless a share of every plant overwinters (and, once a town
 * project has seen to it, plant care and the mended panes). Returns the Seeds
 * gathered.
 */
export function winterRest(state: GameState): number {
  if (!canWinterRest(state)) return 0;
  const seeds = seedsForRest(state);
  const plan = overwinterPlan(state);
  state.seeds += seeds;
  state.seedsLifetime += seeds;

  state.year += 1;
  state.season = 'spring';
  state.fairDone = false;
  state.goalReached = false;
  state.seasonPlayMs = 0;
  state.yearPlayMs = 0;
  state.glow = BALANCE.start.glow;
  state.glowThisYear = 0;
  state.glowThisSeason = 0;
  applyOverwinter(state, plan);
  if (plan.share > 0 && !state.overwinterFrom) state.overwinterFrom = state.year;
  state.autoTendCarry = 0;
  const moss = almanacTotal(state, 'mossyStart');
  if (moss > (state.plants.glowmoss ?? 0)) state.plants.glowmoss = moss;

  grantFirst(state, 'first-rest');
  return seeds;
}
