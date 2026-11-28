import { VISITOR_DEFAULTS } from '../content/visitors';
import { fromBase64, toBase64 } from './base64';
import { grantFirst } from './firsts';
import { bestFair } from './league';
import { hashString } from './rng';
import type { GameState, VisitingGrower } from './types';

// Visiting Growers: a share code of your best Fair (name, glasshouse, Year,
// Pebbles). No backend: base64 JSON plus a checksum.

const PREFIX = 'LLV1';
export const MAX_VISITORS = 5;

interface Payload {
  n: string;
  g: string;
  y: number;
  p: number;
}

export function makeShareCode(state: GameState): string | null {
  const best = bestFair(state);
  if (!best) return null;
  const payload: Payload = {
    n: (state.settings.growerName || VISITOR_DEFAULTS.name).slice(0, 32),
    g: (state.settings.glasshouseName || VISITOR_DEFAULTS.glasshouse).slice(0, 40),
    y: best.year,
    p: best.pebbles,
  };
  const body = toBase64(JSON.stringify(payload));
  return `${PREFIX}.${body}.${hashString(body).toString(36)}`;
}

export function parseShareCode(code: string): VisitingGrower {
  const m = /^LLV1\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)$/.exec(code.trim().replace(/\s+/g, ''));
  if (!m) throw new Error('not a share code');
  if (hashString(m[1]).toString(36) !== m[2]) throw new Error('checksum mismatch');
  const p = JSON.parse(fromBase64(m[1])) as Payload;
  if (typeof p.n !== 'string' || typeof p.g !== 'string' || !Number.isFinite(p.y) || !Number.isFinite(p.p)) {
    throw new Error('bad share code');
  }
  return {
    id: `visitor-${hashString(code.trim()).toString(36)}`,
    name: p.n.slice(0, 32),
    glasshouse: p.g.slice(0, 40),
    year: Math.max(1, Math.floor(p.y)),
    pebbles: Math.max(0, Math.floor(p.p)),
  };
}

export function addVisitor(state: GameState, v: VisitingGrower): boolean {
  if (state.visitors.some((x) => x.id === v.id)) return false;
  if (state.visitors.length >= MAX_VISITORS) state.visitors.shift();
  state.visitors.push(v);
  grantFirst(state, 'visitor');
  return true;
}

export function removeVisitor(state: GameState, id: string): void {
  state.visitors = state.visitors.filter((v) => v.id !== id);
}
