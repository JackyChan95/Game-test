import { BALANCE } from '../content/balance';
import { UPGRADES } from '../content/upgrades';
import { almanacTotal } from './almanac';
import { uniqueOwned } from './keepsakes';
import { lampRoseGlowPct } from './lampRose';
import { milestonesReached } from './milestones';
import { evaluateSill, type SillEval } from './sill';
import type { GameState } from './types';

export interface Bonuses {
  sill: SillEval;
  /** Multiplier applied to every plant. */
  globalMult: number;
  /** Parts of globalMult, for the readout. */
  parts: {
    panes: number;
    /** 1 + every milestone's and care rank's all-Glow lift, added together. */
    tended: number;
    sillGrowth: number;
    seeds: number;
    deepRoots: number;
    lampRose: number;
    warmMemories: number;
  };
  /** Per-plant multipliers (plant care × knacks). */
  plantMult: Record<string, number>;
  tendMult: number;
  autoTendPerSec: number;
  petalMult: number;
  stampMult: number;
  offlineEfficiency: number;
  offlineCapHours: number;
}

export function collectBonuses(state: GameState): Bonuses {
  const sill = evaluateSill(state);
  const SB = BALANCE.sill.bonds;

  let panes = 1;
  let tendFromTools = 1;
  let autoTendPerSec = 0;
  let toolCapHours = 0;
  let careLift = 0;
  const plantMult: Record<string, number> = {};
  for (const u of UPGRADES) {
    if (!state.upgrades[u.id]) continue;
    const e = u.effect;
    switch (e.kind) {
      case 'globalMult':
        panes *= e.x;
        break;
      case 'plantMult':
        plantMult[e.plantId] = (plantMult[e.plantId] ?? 1) * e.x;
        careLift += e.allGlow ?? 0;
        break;
      case 'tendMult':
        tendFromTools *= e.x;
        break;
      case 'autoTend':
        autoTendPerSec += e.perSec;
        break;
      case 'offlineCapHours':
        toolCapHours += e.hours;
        break;
    }
  }
  for (const [pid, x] of Object.entries(sill.knacks.plantMult)) plantMult[pid] = (plantMult[pid] ?? 1) * x;

  const seeds = 1 + BALANCE.winterRest.seedGlowPct * state.seedsLifetime;
  const deepRoots = 1 + almanacTotal(state, 'allPlants') / 100;
  const lampRose = 1 + lampRoseGlowPct(state);
  const warmMemories = 1 + (almanacTotal(state, 'perKeepsakeGlow') / 100) * uniqueOwned(state);
  const sillGrowth = 1 + sill.growth;
  const tended = 1 + BALANCE.plants.milestoneAllGlow * milestonesReached(state) + careLift;
  const globalMult = panes * tended * sillGrowth * seeds * deepRoots * lampRose * warmMemories;

  const ansel = sill.bonds.ansel ? SB.ansel.petalsAndTending[sill.bonds.ansel - 1] : 0;
  const dilly = sill.bonds.dilly ? SB.dilly.stamps[sill.bonds.dilly - 1] : 0;
  const theoRate = sill.bonds.theo ? SB.theo.offlineRate[sill.bonds.theo - 1] : 0;
  const theoHours = sill.bonds.theo ? SB.theo.capHours[sill.bonds.theo - 1] : 0;

  const tendMult = tendFromTools * (1 + ansel + sill.knacks.tendPct + almanacTotal(state, 'tendMult') / 100);
  const petalMult = 1 + ansel + sill.knacks.petalPct + almanacTotal(state, 'petalMult') / 100;
  const stampMult = 1 + dilly + sill.knacks.stampPct + almanacTotal(state, 'stampMult') / 100;
  const offlineEfficiency = Math.min(
    BALANCE.offline.maxEfficiency,
    BALANCE.offline.efficiency + theoRate + sill.knacks.offlineRatePct + almanacTotal(state, 'offlineRate') / 100,
  );
  const offlineCapHours =
    BALANCE.offline.capHours + toolCapHours + theoHours + sill.knacks.offlineCapHours + almanacTotal(state, 'offlineCapHours');

  return {
    sill,
    globalMult,
    parts: { panes, tended, sillGrowth, seeds, deepRoots, lampRose, warmMemories },
    plantMult,
    tendMult,
    autoTendPerSec,
    petalMult,
    stampMult,
    offlineEfficiency,
    offlineCapHours,
  };
}
