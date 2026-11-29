import { createNewGame } from '../state';
import { currentGoal } from '../seasons';
import type { GameState } from '../types';

export const T0 = Date.UTC(2026, 10, 28, 12, 0, 0);

export function newGame(seed = 1234): GameState {
  return createNewGame(T0, seed);
}

/** Put keepsakes in the collection (level 1, no stars unless given). */
export function own(state: GameState, ids: string[], level = 1, stars = 0): void {
  for (const id of ids) state.keepsakes[id] = { level, stars, n: Object.keys(state.keepsakes).length + 1 };
}

/** Put this season's Glow earned exactly at its goal (times a factor). */
export function reachGoal(state: GameState, factor = 1): void {
  state.glowThisSeason = currentGoal(state) * factor;
  state.glowThisYear = Math.max(state.glowThisYear, state.glowThisSeason);
}

/** Own and place keepsakes on the sill, left to right, opening slots as needed. */
export function sill(state: GameState, ids: (string | null)[], level = 1, stars = 0): void {
  own(state, ids.filter((x): x is string => !!x), level, stars);
  state.sillOpen = Math.max(state.sillOpen, ids.length);
  state.sill = Array.from({ length: 6 }, (_, i) => ids[i] ?? null);
}
