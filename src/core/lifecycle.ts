import type { GameState } from './types';

/** Called once for a brand-new save, before the first tick. */
export function startNewGame(state: GameState): void {
  state.flags.started = '1';
}
