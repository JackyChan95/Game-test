import { ALMANAC, ALMANAC_BY_ID } from '../content/almanac';
import { BALANCE } from '../content/balance';
import type { AlmanacBranch, AlmanacEffect, AlmanacNode, GameState } from './types';

type AlmanacKind = AlmanacEffect['kind'];

export function effectValue(e: AlmanacEffect): number {
  switch (e.kind) {
    case 'mossyStart':
      return e.count;
    case 'eventEnvelope':
      return e.count;
    case 'offlineCapHours':
      return e.hours;
    case 'maxLevel':
      return e.levels;
    default:
      return e.pct;
  }
}

export function almanacRank(state: Pick<GameState, 'almanac'>, id: string): number {
  return state.almanac[id] ?? 0;
}

/** Sum of an effect kind over every bought rank (percent values stay in percent). */
export function almanacTotal(state: Pick<GameState, 'almanac'>, kind: AlmanacKind): number {
  let total = 0;
  for (const node of ALMANAC) {
    if (node.effect.kind !== kind) continue;
    total += effectValue(node.effect) * almanacRank(state, node.id);
  }
  return total;
}

export function branchNodes(branch: AlmanacBranch): AlmanacNode[] {
  return ALMANAC.filter((n) => n.branch === branch).sort((a, b) => a.depth - b.depth);
}

/** Seeds for the given 1-based rank of a node. Cost doubles with depth in the branch; Coast ranks rise by a step. */
export function almanacRankCost(node: AlmanacNode, rank: number): number {
  if (node.repeat) return node.repeat.base + node.repeat.step * (rank - 1);
  const depth = node.depth + rank - 1;
  return BALANCE.almanac.costBase * Math.pow(BALANCE.almanac.costGrowth, depth - 1);
}

export function branchOpen(state: Pick<GameState, 'features'>, branch: AlmanacBranch): boolean {
  if (!state.features.almanac) return false;
  if (branch === 'lamp') return !!state.features.almanacLamp;
  if (branch === 'coast') return !!state.features.endless;
  return true;
}

export type AlmanacStatus = 'owned' | 'available' | 'locked' | 'closed' | 'poor';

export function almanacStatus(state: GameState, id: string): { status: AlmanacStatus; cost: number; rank: number } {
  const node = ALMANAC_BY_ID[id];
  const rank = almanacRank(state, id);
  // Ordinary nodes end at their last rank; a Coast node only ends if it has one (ranks > 0).
  if ((!node.repeat || node.ranks > 0) && rank >= node.ranks) return { status: 'owned', cost: 0, rank };
  const cost = almanacRankCost(node, rank + 1);
  if (!branchOpen(state, node.branch)) return { status: 'closed', cost, rank };
  // Coast nodes stand alone: each can be ranked up forever.
  if (rank === 0 && !node.repeat) {
    const chain = branchNodes(node.branch);
    const i = chain.findIndex((n) => n.id === id);
    const prev = chain[i - 1];
    if (prev && almanacRank(state, prev.id) < prev.ranks) return { status: 'locked', cost, rank };
  }
  if (state.seeds < cost) return { status: 'poor', cost, rank };
  return { status: 'available', cost, rank };
}

export function buyAlmanac(state: GameState, id: string): boolean {
  const s = almanacStatus(state, id);
  if (s.status !== 'available') return false;
  state.seeds -= s.cost;
  state.almanac[id] = s.rank + 1;
  return true;
}

/** Seeds to buy every rank of every node that has a last rank (the Coast branch never ends). */
export function almanacTotalCost(): number {
  let total = 0;
  for (const n of ALMANAC) if (!n.repeat) for (let r = 1; r <= n.ranks; r++) total += almanacRankCost(n, r);
  return total;
}
