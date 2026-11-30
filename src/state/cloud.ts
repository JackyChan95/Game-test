import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { deserialize, serialize } from '../core/save';
import type { GameState } from '../core/types';

// Saves to the player's Claude account when the game runs inside a claude.ai
// artifact. The page host offers each signed-in person a private store
// (data/users/<their id>/…) that survives new versions of the page and
// follows the account between devices, unlike the browser's own storage.
// Anywhere else (the app, a local web build) this does nothing and the
// device save is all there is.

export type CloudStatus = 'off' | 'connecting' | 'on' | 'unavailable';

interface DocSnap {
  exists: boolean;
  data(): Record<string, unknown> | undefined;
}
interface DocRef {
  get(): Promise<DocSnap>;
  set(data: Record<string, unknown>): Promise<void>;
}
interface Db {
  doc(path: string): DocRef;
}
interface User {
  id(): Promise<string | null>;
}
interface Host {
  use(name: string): Promise<unknown>;
}

/** Older event boards are only shown when they happen; drop them if a save ever nears the store's 256 KiB limit. */
const COMPACT_OVER = 180_000;
const KEEP_BOARDS = 8;

let ref: DocRef | null = null;
let status: CloudStatus = 'off';
const listeners = new Set<(s: CloudStatus) => void>();
let writing = false;
let queued: { state: GameState; now: number } | null = null;

function setStatus(s: CloudStatus) {
  status = s;
  for (const fn of listeners) fn(s);
}

export function cloudStatus(): CloudStatus {
  return status;
}

export function onCloudStatus(fn: (s: CloudStatus) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function useCloudStatus(): CloudStatus {
  const [s, setS] = useState(status);
  useEffect(() => onCloudStatus(setS), []);
  return s;
}

function host(): Host | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const c = (window as unknown as { claude?: Host }).claude;
  return c && typeof c.use === 'function' ? c : null;
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(id);
        resolve(v);
      },
      (e) => {
        clearTimeout(id);
        reject(e);
      },
    );
  });
}

/** Find this person's save slot. False when there's no account store here (or no signed-in person). */
export async function connectCloud(): Promise<boolean> {
  const c = host();
  if (!c) {
    setStatus('off');
    return false;
  }
  setStatus('connecting');
  try {
    const [db, user] = (await withTimeout(Promise.all([c.use('db'), c.use('user')]), 12_000)) as [Db | null, User | null];
    const id = user ? await user.id() : null;
    if (!db || !id) {
      setStatus('unavailable');
      return false;
    }
    ref = db.doc(`data/users/${id}/save`);
    return true;
  } catch {
    setStatus('unavailable');
    return false;
  }
}

/**
 * Read the account save. `undefined` means it couldn't be read (so nothing
 * should be written over it this visit); `null` means there isn't one yet.
 */
export async function loadCloud(now: number): Promise<GameState | null | undefined> {
  if (!ref) return undefined;
  try {
    const snap = await withTimeout(ref.get(), 10_000);
    const d = snap.exists ? snap.data() : undefined;
    const json = d && typeof d.save === 'string' ? d.save : null;
    setStatus('on');
    if (!json) return null;
    try {
      return deserialize(json, now);
    } catch {
      return null;
    }
  } catch {
    ref = null;
    setStatus('unavailable');
    return undefined;
  }
}

function compact(state: GameState, now: number): string {
  let json = serialize(state, now);
  if (json.length <= COMPACT_OVER) return json;
  const keepFrom = state.eventHistory.length - KEEP_BOARDS;
  const lighter: GameState = {
    ...state,
    eventHistory: state.eventHistory.map((r, i) => (i < keepFrom ? { ...r, board: [] } : r)),
  };
  json = serialize(lighter, now);
  return json;
}

/** Write the account save, one write at a time; the newest state waiting goes next. */
export async function writeCloud(state: GameState, now: number): Promise<void> {
  if (!ref || status !== 'on') return;
  if (writing) {
    queued = { state, now };
    return;
  }
  writing = true;
  try {
    await ref.set({ savedAt: now, save: compact(state, now) });
  } catch (e) {
    const code = (e as { code?: string } | null)?.code;
    // A view-only member can't write even their own slot; stop trying for this visit.
    if (code !== 'unavailable' && code !== 'resource_exhausted') {
      ref = null;
      setStatus('unavailable');
    }
  } finally {
    writing = false;
    const next = queued;
    queued = null;
    if (next) await writeCloud(next.state, next.now);
  }
}
