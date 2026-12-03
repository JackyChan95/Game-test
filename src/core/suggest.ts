import { optimizeSill } from './bot';
import { eventFor } from './seasons';
import type { GameState, SillSlots } from './types';

// One-tap arrangements for the Windowsill, worked out from your own collection
// by the same search the balance bot uses: the most Growth while you grow, or
// the most Pebbles at the season's event (its time of day, Charm, Bonds).

export type Suggestion = 'growth' | 'event';

export function suggestedSill(state: GameState, kind: Suggestion): SillSlots {
  return optimizeSill(state, kind === 'growth' ? 'growth' : eventFor(state.season).hue);
}
