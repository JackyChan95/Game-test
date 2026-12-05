import { BALANCE } from '../content/balance';
import { EVENTS } from '../content/events';
import type { EventDef, GameState, PlantDef, SeasonId } from './types';
import { SEASONS } from './types';
import { almanacTotal } from './almanac';
import { conditionGoalMult } from './conditions';
import { PLANTS } from '../content/plants';
import { HEART_FOR_PLANT } from '../content/characters';
import { isClose, sillCountOf } from './sill';

export function seasonIndex(s: SeasonId): number {
  return SEASONS.indexOf(s);
}

/** Is (year, season) at or after (minYear, minSeason)? */
export function isAtOrAfter(year: number, season: SeasonId, minYear: number, minSeason: SeasonId): boolean {
  return year > minYear || (year === minYear && seasonIndex(season) >= seasonIndex(minSeason));
}

/**
 * Glow to earn within a season (from its start) to open its event. Past the
 * table, goals hold at its last row until the story is finished (so a player
 * who misses the Year 4 win can always catch up). Endless Years, which start
 * the Year after the story ends, have goals of their own that grow each Year.
 */
/**
 * Endless, once plants overwinter: how much higher a Year's goals are than
 * they'd be for a garden that starts from nothing (see BALANCE.overwinter).
 */
export function overwinterGoalMult(from: number, year: number): number {
  if (!from || year <= from) return 1;
  const O = BALANCE.overwinter;
  const n = year - from;
  let mult = Math.pow(O.goalLevel, Math.min(n, O.goalRampYears) / O.goalRampYears);
  for (let i = 1; i <= n; i++) mult *= 1 + (O.goalGrowth - 1) * Math.pow(O.goalEase, Math.max(0, i - O.goalEaseFrom));
  return mult;
}

/** How many of Act IV's coastal plants have arrived (each comes with its chapter). */
export function coastPlantsUnlocked(state: Partial<Pick<GameState, 'chapter'>>): number {
  const ch = state.chapter ?? 0;
  return BALANCE.seasons.coastPlantChapters.filter((c) => ch >= c).length;
}

export function seasonGoal(
  state: Pick<GameState, 'almanac' | 'endless' | 'storyDoneYear'> & Partial<Pick<GameState, 'chapter' | 'overwinterFrom'>>,
  year: number,
  season: SeasonId,
): number {
  const S = BALANCE.seasons;
  const y = Math.max(1, year);
  const i = seasonIndex(season);
  const firstEndless = Math.max(S.goals.length, state.storyDoneYear || 0) + 1;
  // Endless goals grow each Year, and again with each coastal plant you've been given
  // (a chapter plays at an event, so the bigger goal starts with the next season).
  // Once plants overwinter, an established garden grows every Year, and so do the goals.
  const kept = overwinterGoalMult(state.overwinterFrom || 0, y);
  const base =
    state.endless && y >= firstEndless
      ? S.endlessGoals[i] * Math.pow(S.endlessGrowth, y - firstEndless) * Math.pow(S.coastPlantGoal, coastPlantsUnlocked(state)) * kept
      : S.goals[Math.min(y, S.goals.length) - 1][i];
  const discount = almanacTotal(state, 'goalDiscount') / 100;
  return base * (1 - discount);
}

export function currentGoal(state: GameState): number {
  // This Year's weather can make a season harder (only the live goal: Seeds and offerings use the plain one).
  return seasonGoal(state, state.year, state.season) * conditionGoalMult(state, state.season);
}

export function eventFor(season: SeasonId): EventDef {
  return EVENTS[seasonIndex(season)];
}

export function nextSeason(season: SeasonId): SeasonId | null {
  const i = seasonIndex(season);
  return i < 3 ? SEASONS[i + 1] : null;
}

/**
 * Plant gating repeats every Year: each Year starts with only the Spring
 * plants and new ones arrive with the seasons. A plant with a later starting
 * Year (Aurora Willow, Year 2) is available in every season from that Year on.
 * A Bond with someone (two of their keepsakes on the sill) brings their plant
 * in from Spring, so every route can grow its plant all Year.
 */
export function plantAvailable(
  p: PlantDef,
  state: Pick<GameState, 'year' | 'season' | 'endless'> & Partial<Pick<GameState, 'sill' | 'sillOpen' | 'keepsakes' | 'chapter' | 'flags'>>,
): boolean {
  if (p.endless && !state.endless) return false;
  if (p.unlockChapter && (state.chapter ?? 0) < p.unlockChapter) return false;
  if (state.year < p.availableFrom.year) return false;
  if (p.availableFrom.year > 1) return true;
  if (seasonIndex(state.season) >= seasonIndex(p.availableFrom.season)) return true;
  return bondedEarly(p, state);
}

/** Here only because a Bond brought it in ahead of its season. */
export function hereEarly(
  p: PlantDef,
  state: Pick<GameState, 'year' | 'season' | 'endless'> & Partial<Pick<GameState, 'sill' | 'sillOpen' | 'keepsakes' | 'flags'>>,
): boolean {
  if (p.availableFrom.year > 1 || state.year < p.availableFrom.year) return false;
  if (seasonIndex(state.season) >= seasonIndex(p.availableFrom.season)) return false;
  return bondedEarly(p, state);
}

/** Is this plant here early because of a Bond? */
export function bondedEarly(p: PlantDef, state: Partial<Pick<GameState, 'sill' | 'sillOpen' | 'keepsakes' | 'flags'>>): boolean {
  const heart = HEART_FOR_PLANT[p.id];
  if (!heart) return false;
  // Once you're close (their letter answered), their Bond is always on.
  if (state.flags && isClose(state.flags, heart)) return true;
  if (!state.sill || !state.keepsakes || state.sillOpen === undefined) return false;
  return sillCountOf({ sill: state.sill, sillOpen: state.sillOpen, keepsakes: state.keepsakes }, heart) >= BALANCE.sill.bonds.tiers[0];
}

/** Your best plant: the highest rate among the plants you can grow right now. */
export function bestPlantId(state: GameState): string | null {
  let best: PlantDef | null = null;
  for (const p of PLANTS) if (plantAvailable(p, state) && (!best || p.rate > best.rate)) best = p;
  return best?.id ?? null;
}
