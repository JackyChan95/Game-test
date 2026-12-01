import { BALANCE } from '../content/balance';
import { PLANTS } from '../content/plants';
import type { GameState } from './types';

const P = BALANCE.plants;

// A plant's milestones (25, 50, 100, 150, 200, then every 50) double that
// plant and add to all Glow. They follow the owned count, so they reset with
// the plants.

const LAST = P.milestones[P.milestones.length - 1];

export function milestoneCount(owned: number): number {
  let c = 0;
  for (const m of P.milestones) if (owned >= m) c++;
  if (owned >= LAST + P.milestoneEvery) c += Math.floor((owned - LAST) / P.milestoneEvery);
  return c;
}

/** The owned count of the i-th milestone (0-based). */
export function milestoneAt(i: number): number {
  return i < P.milestones.length ? P.milestones[i] : LAST + (i - P.milestones.length + 1) * P.milestoneEvery;
}

/** That plant's own output: ×2 per milestone. */
export function milestoneMult(owned: number): number {
  return Math.pow(P.milestoneMult, milestoneCount(owned));
}

export function nextMilestone(owned: number): number {
  return milestoneAt(milestoneCount(owned));
}

/** Milestones reached right now across every plant. Each adds to all Glow. */
export function milestonesReached(state: Pick<GameState, 'plants'>): number {
  let c = 0;
  for (const p of PLANTS) c += milestoneCount(state.plants[p.id] ?? 0);
  return c;
}
