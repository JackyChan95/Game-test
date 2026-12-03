import { BALANCE } from '../content/balance';
import { KEEPSAKE_BY_ID, KEEPSAKES } from '../content/keepsakes';
import { almanacTotal } from './almanac';
import type { GameState, Keepsake } from './types';

const K = BALANCE.keepsakes;

export interface KeepsakeStats {
  /** Growth as a fraction (0.06 = +6%). */
  growth: number;
  charm: number;
}

/** Level-1, zero-star stats after lean. */
export function keepsakeBase(def: Keepsake): KeepsakeStats {
  const r = K.rarity[def.rarity];
  const l = K.lean[def.lean];
  return { growth: r.growth * l.growth, charm: r.charm * l.charm };
}

/** +10% of base per level above 1, +15% of base per bloom star. */
export function statMultiplier(level: number, stars: number): number {
  return 1 + K.levelPct * (level - 1) + K.starPct * stars;
}

export function keepsakeStats(def: Keepsake, level: number, stars: number): KeepsakeStats {
  const b = keepsakeBase(def);
  const m = statMultiplier(level, stars);
  return { growth: b.growth * m, charm: b.charm * m };
}

export function ownedStats(state: GameState, id: string): KeepsakeStats {
  const o = state.keepsakes[id];
  return keepsakeStats(KEEPSAKE_BY_ID[id], o?.level ?? 1, o?.stars ?? 0);
}

/** A keepsake's level cap: its rarity's, raised by Pressed Deeper (the Almanac's Coast branch). */
export function maxLevel(def: Keepsake, state?: Pick<GameState, 'almanac'>): number {
  return K.rarity[def.rarity].maxLevel + (state ? almanacTotal(state, 'maxLevel') : 0);
}

/** Petals to go from `level` to `level + 1`: ceil(5 × 1.22^(level − 1)), less Pressing Paper. */
export function levelCost(state: Pick<GameState, 'almanac'>, level: number): number {
  const discount = almanacTotal(state, 'levelDiscount') / 100;
  return Math.ceil(K.levelCost.base * Math.pow(K.levelCost.growth, level - 1) * (1 - discount));
}

export function canLevelUp(state: GameState, id: string): boolean {
  const o = state.keepsakes[id];
  if (!o) return false;
  if (o.level >= maxLevel(KEEPSAKE_BY_ID[id], state)) return false;
  return state.petals >= levelCost(state, o.level);
}

export function levelUp(state: GameState, id: string): boolean {
  if (!canLevelUp(state, id)) return false;
  const o = state.keepsakes[id];
  state.petals -= levelCost(state, o.level);
  o.level += 1;
  return true;
}

export type GrantResult =
  | { kind: 'new'; id: string }
  | { kind: 'star'; id: string; stars: number }
  | { kind: 'overflow'; id: string; petals: number; stamps: number };

/** Add a keepsake: new at level 1, a duplicate adds a bloom star, past 5 stars it converts. */
export function grantKeepsake(state: GameState, id: string): GrantResult {
  const o = state.keepsakes[id];
  if (!o) {
    const n = Object.keys(state.keepsakes).length + 1;
    state.keepsakes[id] = { level: 1, stars: 0, n, fresh: true };
    return { kind: 'new', id };
  }
  if (o.stars < K.maxStars) {
    o.stars += 1;
    return { kind: 'star', id, stars: o.stars };
  }
  state.petals += K.overflow.petals;
  state.stamps += K.overflow.stamps;
  state.stats.petalsEarned += K.overflow.petals;
  state.stats.stampsEarned += K.overflow.stamps;
  return { kind: 'overflow', id, petals: K.overflow.petals, stamps: K.overflow.stamps };
}

export function uniqueOwned(state: Pick<GameState, 'keepsakes'>): number {
  return Object.keys(state.keepsakes).length;
}

/** A pullable keepsake is in the envelope pool once its companion has been met. */
export function inPool(state: Pick<GameState, 'chapter'>, def: Keepsake): boolean {
  return def.source.kind === 'pull' && state.chapter >= def.source.poolAfterChapter;
}

export function poolKeepsakes(state: Pick<GameState, 'chapter'>): Keepsake[] {
  return KEEPSAKES.filter((k) => inPool(state, k));
}
