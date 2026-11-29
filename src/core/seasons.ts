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

/**
 * Glow to earn within a season (from its start) to open its event. Past the
 * table, goals hold at its last row until the story is finished (so a player
 * who misses the Year 4 win can always catch up). Endless Years, which start
 * the Year after the story ends, have goals of their own that grow each Year.
 */
export function seasonGoal(
  state: Pick<GameState, 'almanac' | 'endless' | 'storyDoneYear'>,
  year: number,
  season: SeasonId,
): number {
  const S = BALANCE.seasons;
  const y = Math.max(1, year);
  const i = seasonIndex(season);
  const firstEndless = Math.max(S.goals.length, state.storyDoneYear || 0) + 1;
  const base =
    state.endless && y >= firstEndless
      ? S.endlessGoals[i] * Math.pow(S.endlessGrowth, y - firstEndless)
      : S.goals[Math.min(y, S.goals.length) - 1][i];
  const discount = almanacTotal(state, 'goalDiscount') / 100;
  return base * (1 - discount);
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
