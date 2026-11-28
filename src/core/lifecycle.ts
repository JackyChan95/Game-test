import { checkChapters } from './story';
import type { GameState } from './types';

/** Called once for a brand-new save, before the first tick: Chapter 1 plays. */
export function startNewGame(state: GameState): void {
  state.flags.started = '1';
  checkChapters(state);
}
