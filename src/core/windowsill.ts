import { BALANCE } from '../content/balance';
import { EPILOGUE_SCENE, KEEPSAKE_BY_ID } from '../content/keepsakes';
import { grantFirst } from './firsts';
import { evaluateSill } from './sill';
import { queueScene } from './scenesQueue';
import type { GameState, SillSlots } from './types';

/** Put a keepsake in a slot. If it is already on the sill, the two slots swap. */
export function placeKeepsake(state: GameState, id: string, slot: number): boolean {
  if (!state.keepsakes[id] || slot < 0 || slot >= state.sillOpen) return false;
  const from = state.sill.indexOf(id);
  if (from === slot) return true;
  if (from >= 0) state.sill[from] = state.sill[slot];
  state.sill[slot] = id;
  afterSillChange(state);
  return true;
}

/** Move the keepsake in a slot one step left (−1) or right (+1), swapping with whatever is there. */
export function moveOnSill(state: GameState, slot: number, dir: -1 | 1): boolean {
  const to = slot + dir;
  const id = state.sill[slot];
  if (!id || to < 0 || to >= state.sillOpen) return false;
  return placeKeepsake(state, id, to);
}

export function removeFromSill(state: GameState, slot: number): boolean {
  if (!state.sill[slot]) return false;
  state.sill[slot] = null;
  afterSillChange(state);
  return true;
}

export function firstEmptySlot(state: GameState): number {
  for (let i = 0; i < state.sillOpen; i++) if (!state.sill[i]) return i;
  return -1;
}

/** Replace the whole sill (the bot and arrangements use this). Unowned ids are dropped. */
export function setSill(state: GameState, sill: SillSlots): void {
  const seen = new Set<string>();
  state.sill = Array.from({ length: BALANCE.sill.slots }, (_, i) => {
    const id = sill[i];
    if (!id || i >= state.sillOpen || !state.keepsakes[id] || seen.has(id)) return null;
    seen.add(id);
    return id;
  });
  afterSillChange(state);
}

/** A name for an arrangement: trimmed, short, and never empty. */
export function arrangementName(name: string, fallback: string): string {
  const t = name.trim().slice(0, BALANCE.sill.arrangementNameMax);
  return t || fallback;
}

/**
 * Save the sill as it is now: over an existing arrangement (index < count) or
 * as a new one at the end (index === count), up to maxArrangements.
 */
export function saveArrangement(state: GameState, index: number, name: string): boolean {
  if (index < 0 || index > state.arrangements.length || index >= BALANCE.sill.maxArrangements) return false;
  const a = { name: arrangementName(name, `#${index + 1}`), sill: state.sill.slice() };
  if (index < state.arrangements.length) state.arrangements[index] = a;
  else state.arrangements.push(a);
  grantFirst(state, 'first-arrangement');
  return true;
}

export function renameArrangement(state: GameState, index: number, name: string): boolean {
  const a = state.arrangements[index];
  if (!a) return false;
  a.name = arrangementName(name, a.name);
  return true;
}

export function loadArrangement(state: GameState, index: number): boolean {
  const a = state.arrangements[index];
  if (!a) return false;
  setSill(state, a.sill);
  return true;
}

export function deleteArrangement(state: GameState, index: number): void {
  state.arrangements.splice(index, 1);
}

/** Firsts for synergies, and the first time a pair completes, its epilogue. */
export function afterSillChange(state: GameState): void {
  const ev = evaluateSill(state);
  if (ev.slots.some(Boolean)) grantFirst(state, 'first-placed');
  for (const s of ev.synergies) {
    if (s.kind === 'harmony') grantFirst(state, 'first-harmony');
    if (s.kind === 'wholeDay') grantFirst(state, 'first-wholeday');
    if (s.kind === 'bond') grantFirst(state, 'first-bond');
    if (s.kind === 'correspondence') {
      grantFirst(state, 'first-correspondence');
      const companion = KEEPSAKE_BY_ID[s.a].companion;
      const flag = `epilogue:${companion}`;
      const scene = EPILOGUE_SCENE[companion];
      if (scene && !state.flags[flag]) {
        state.flags[flag] = '1';
        queueScene(state, { sceneId: scene, kind: 'epilogue' });
      }
    }
  }
}
