import { fromBase64, toBase64 } from './base64';
import { hashString } from './rng';
import { createNewGame, defaultSettings, SAVE_VERSION } from './state';
import type { GameState } from './types';

// One versioned JSON blob. Migrations upgrade older blobs step by step, then
// normalize() fills any missing fields from a fresh game, so a save from an
// older build always loads.

export interface SaveBlob {
  v: number;
  savedAt: number;
  state: unknown;
}

type Migration = (state: Record<string, unknown>) => Record<string, unknown>;

/** MIGRATIONS[n] upgrades a version-n state to version n+1. */
export const MIGRATIONS: Record<number, Migration> = {
  // 1: (s) => ({ ...s, newField: defaultValue }),
};

export function serialize(state: GameState, now: number): string {
  const blob: SaveBlob = { v: SAVE_VERSION, savedAt: now, state };
  return JSON.stringify(blob);
}

export function migrate(raw: Record<string, unknown>, fromVersion: number): Record<string, unknown> {
  let s = raw;
  for (let v = fromVersion; v < SAVE_VERSION; v++) {
    const m = MIGRATIONS[v];
    if (m) s = m(s);
  }
  return s;
}

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

/** Fill missing or mistyped top-level fields from a fresh game. */
export function normalize(raw: Record<string, unknown>, now: number): GameState {
  const fresh = createNewGame(now) as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = { ...fresh };
  for (const key of Object.keys(fresh)) {
    const want = fresh[key];
    const got = raw[key];
    if (got === undefined) continue;
    if (want === null || got === null) {
      out[key] = got;
    } else if (Array.isArray(want)) {
      if (Array.isArray(got)) out[key] = got;
    } else if (isObject(want)) {
      if (isObject(got)) out[key] = key === 'settings' || key === 'stats' ? { ...want, ...got } : got;
    } else if (typeof want === typeof got) {
      out[key] = got;
    }
  }
  const s = out as unknown as GameState;
  s.version = SAVE_VERSION;
  s.settings = { ...defaultSettings(), ...s.settings };
  // Keep the sill the right length.
  const slots = (fresh.sill as unknown[]).length;
  s.sill = Array.from({ length: slots }, (_, i) => (typeof s.sill[i] === 'string' ? s.sill[i] : null));
  if (!Number.isFinite(s.glow)) s.glow = 0;
  return s;
}

export function deserialize(json: string, now: number): GameState {
  const blob = JSON.parse(json) as SaveBlob;
  if (!isObject(blob) || typeof blob.v !== 'number' || !isObject(blob.state)) throw new Error('not a save');
  if (blob.v > SAVE_VERSION) throw new Error('save from a newer version');
  return normalize(migrate(blob.state, blob.v), now);
}

const EXPORT_PREFIX = 'LL';

/** Export as a text string: LL<version>.<base64 JSON>.<checksum> */
export function exportSave(state: GameState, now: number): string {
  const body = toBase64(serialize(state, now));
  return `${EXPORT_PREFIX}${SAVE_VERSION}.${body}.${hashString(body).toString(36)}`;
}

export function importSave(code: string, now: number): GameState {
  const trimmed = code.trim().replace(/\s+/g, '');
  const m = /^LL(\d+)\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)$/.exec(trimmed);
  if (!m) throw new Error('not a Lantern & Loam save code');
  const [, , body, sum] = m;
  if (hashString(body).toString(36) !== sum) throw new Error('checksum mismatch');
  return deserialize(fromBase64(body), now);
}
