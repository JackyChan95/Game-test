import { FIRST_BY_ID } from '../content/firsts';
import { STR } from '../content/strings';
import { addStamps } from './currency';
import { pushNotice } from './notices';
import type { GameState } from './types';

/** One-time achievements. Each pays Stamps once. */
export function grantFirst(state: GameState, id: string): boolean {
  if (state.firsts[id]) return false;
  const def = FIRST_BY_ID[id];
  if (!def) return false;
  state.firsts[id] = true;
  const got = addStamps(state, def.stamps);
  pushNotice(state, STR.notices.first(def.title, got));
  return true;
}
