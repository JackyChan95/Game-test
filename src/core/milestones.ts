import { BALANCE } from '../content/balance';
import { PLANTS } from '../content/plants';
import type { GameState } from './types';

const P = BALANCE.plants;

// A plant's milestones (25, 50, 100, 150 and 200 owned) double that plant and
// add to all Glow. They follow the owned count, so they reset with the plants.

export function milestoneCount(owned: number): number {
  let c = 0;
  for (const m of P.milestones) if (owned >= m) c++;
  return c;
}

/** That plant's own output: ×2 per milestone. */
export function milestoneMult(owned: number): number {
  return Math.pow(P.milestoneMult, milestoneCount(owned));
}

export function nextMilestone(owned: number): number | null {
  for (const m of P.milestones) if (owned < m) return m;
  return null;
}

/** Milestones reached right now across every plant. Each adds to all Glow. */
export function milestonesReached(state: Pick<GameState, 'plants'>): number {
  let c = 0;
  for (const p of PLANTS) c += milestoneCount(state.plants[p.id] ?? 0);
  return c;
}
