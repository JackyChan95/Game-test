import { BALANCE } from '../content/balance';
import { EVENTS } from '../content/events';
import type { EventDef, GameState, PlantDef, SeasonId } from './types';
import { SEASONS } from './types';
import { almanacTotal } from './almanac';

export function seasonIndex(s: SeasonId): number {
  return SEASONS.indexOf(s);
}

/** Is (year, season) at or after (minYear, minSeason)? */
export function isAtOrAfter(year: number, season: SeasonId, minYear: number, minSeason: SeasonId): boolean {
  return year > minYear || (year === minYear && seasonIndex(season) >= seasonIndex(minSeason));
}

/** Glow earned this Year needed to open a season's event. */
export function seasonGoal(state: Pick<GameState, 'almanac'>, year: number, season: SeasonId): number {
  const base = BALANCE.seasons.goals[seasonIndex(season)] * yearGoalFactor(year);
  const discount = almanacTotal(state, 'goalDiscount') / 100;
  return base * (1 - discount);
}

/** Product of the per-Year goal growth up to this Year. */
export function yearGoalFactor(year: number): number {
  const list = BALANCE.seasons.perYearList;
  if (!list.length) return Math.pow(BALANCE.seasons.perYear, year - 1);
  let f = 1;
  for (let y = 2; y <= year; y++) f *= list[Math.min(y - 2, list.length - 1)];
  return f;
}

export function currentGoal(state: GameState): number {
  return seasonGoal(state, state.year, state.season);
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
 */
export function plantAvailable(p: PlantDef, state: Pick<GameState, 'year' | 'season' | 'endless'>): boolean {
  if (p.endless && !state.endless) return false;
  if (state.year < p.availableFrom.year) return false;
  if (p.availableFrom.year > 1) return true;
  return seasonIndex(state.season) >= seasonIndex(p.availableFrom.season);
}
