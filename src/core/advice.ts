import { BALANCE } from '../content/balance';
import { PLANTS } from '../content/plants';
import { bulkCost, milestoneCount, milestoneMult, nextMilestone, plantCost, type Derived } from './economy';
import { plantAvailable } from './seasons';
import type { GameState } from './types';

// What to buy next, the way the balance bot judges it: seconds until a purchase
// has paid for itself, counting the wait to afford it. Each plant is weighed
// both one at a time and as a run to its next milestone (which doubles it and
// lifts all Glow).

export interface PlantAdvice {
  id: string;
  /** Wait to afford + time to pay back, in seconds (lower is better). */
  score: number;
  /** The run to the next milestone is the better buy. */
  toMilestone: boolean;
  /** This plant's share of your Glow/s (0–1). */
  share: number;
}

export function plantAdvice(state: GameState, d: Derived): PlantAdvice[] {
  const step = BALANCE.plants.milestoneAllGlow;
  const rate = Math.max(1e-9, d.glowPerSec);
  const tended = d.bonuses.parts.tended;
  const out: PlantAdvice[] = [];
  for (const p of PLANTS) {
    if (!plantAvailable(p, state)) continue;
    const o = state.plants[p.id] ?? 0;
    const unit = p.rate * (d.bonuses.plantMult[p.id] ?? 1) * d.bonuses.globalMult;
    const next = nextMilestone(o);
    let best = Infinity;
    let toMilestone = false;
    for (const t of next && next > o + 1 ? [o + 1, next] : [o + 1]) {
      const own = unit * (t * milestoneMult(t) - o * milestoneMult(o));
      // A milestone's all-Glow lift scales everything else too.
      const lift = ((d.glowPerSec + own) * step * (milestoneCount(t) - milestoneCount(o))) / tended;
      const delta = own + lift;
      if (delta <= 0) continue;
      const cost = t === o + 1 ? plantCost(p, o) : bulkCost(p, o, t - o);
      const score = Math.max(0, (cost - state.glow) / rate) + cost / delta;
      if (score < best) {
        best = score;
        toMilestone = t !== o + 1;
      }
    }
    out.push({ id: p.id, score: best, toMilestone, share: (d.plantRates[p.id] ?? 0) / rate });
  }
  return out;
}

/** The plant that pays back soonest right now. */
export function bestBuy(state: GameState, d: Derived): string | null {
  let best: PlantAdvice | null = null;
  for (const a of plantAdvice(state, d)) if (!best || a.score < best.score) best = a;
  return best && Number.isFinite(best.score) ? best.id : null;
}
