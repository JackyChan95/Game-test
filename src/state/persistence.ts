import AsyncStorage from '@react-native-async-storage/async-storage';
import { deserialize, serialize } from '../core/save';
import type { GameState } from '../core/types';

const KEY = 'lantern-and-loam/save';
const BACKUP_KEY = 'lantern-and-loam/save-backup';

export async function loadSave(now: number): Promise<GameState | null> {
  for (const key of [KEY, BACKUP_KEY]) {
    try {
      const json = await AsyncStorage.getItem(key);
      if (json) return deserialize(json, now);
    } catch {
      // Try the backup next; a broken save never stops the game from opening.
    }
  }
  return null;
}

let writing = false;
let pending: { state: GameState; now: number } | null = null;

/** Save, coalescing overlapping writes. The previous save is kept as a backup. */
export async function writeSave(state: GameState, now: number): Promise<void> {
  if (writing) {
    pending = { state, now };
    return;
  }
  writing = true;
  try {
    const json = serialize(state, now);
    const prev = await AsyncStorage.getItem(KEY);
    if (prev) await AsyncStorage.setItem(BACKUP_KEY, prev);
    await AsyncStorage.setItem(KEY, json);
  } catch {
    // Storage full or unavailable: keep playing, try again at the next autosave.
  } finally {
    writing = false;
    if (pending) {
      const p = pending;
      pending = null;
      await writeSave(p.state, p.now);
    }
  }
}

export async function clearSave(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([KEY, BACKUP_KEY]);
  } catch {
    // Storage unavailable: the fresh game is saved over it at the next write anyway.
  }
}
