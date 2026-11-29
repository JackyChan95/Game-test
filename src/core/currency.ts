import { BALANCE } from '../content/balance';
import { collectBonuses } from './bonuses';
import * as N from './num';
import type { GameState } from './types';

export function addGlow(state: GameState, amount: N.Num): void {
  state.glow = N.add(state.glow, amount);
  state.glowThisYear = N.add(state.glowThisYear, amount);
  state.glowThisSeason = N.add(state.glowThisSeason, amount);
  state.glowLifetime = N.add(state.glowLifetime, amount);
}

export function addPetals(state: GameState, amount: number): number {
  const n = Math.max(0, Math.round(amount));
  state.petals += n;
  state.stats.petalsEarned += n;
  return n;
}

/** Stamps from any source are multiplied by Stamp bonuses (Dilly's Bond, knacks, Almanac). */
export function addStamps(state: GameState, base: number, stampMult?: number): number {
  const mult = stampMult ?? collectBonuses(state).stampMult;
  const n = Math.max(0, Math.round(base * mult));
  state.stamps += n;
  state.stats.stampsEarned += n;
  return n;
}

/** Petal rewards for events and milestones grow each Year. */
export function petalYearFactor(year: number): number {
  return Math.pow(BALANCE.petalYearScale, Math.max(0, year - 1));
}
