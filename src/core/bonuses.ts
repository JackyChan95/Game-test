import { BALANCE } from '../content/balance';
import { CHARACTERS, HEARTS } from '../content/characters';
import { PLANTS } from '../content/plants';
import { UPGRADES } from '../content/upgrades';
import { almanacTotal } from './almanac';
import { conditionMult, conditionPlantMult } from './conditions';
import { restorationTotals } from './restorations';
import { heartPlantMult } from './hearts';
import { bestPlantId } from './seasons';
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
    /** This Year's weather on all Glow. */
    weather: number;
    /** The town's restorations. */
    restored: number;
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
  // This Year's weather: some plants thrive, and in Gales your best plant suffers.
  for (const p of PLANTS) {
    const x = conditionPlantMult(state, p.id);
    if (x !== 1) plantMult[p.id] = (plantMult[p.id] ?? 1) * x;
  }
  const gale = conditionMult(state, 'bestPlant');
  if (gale !== 1) {
    const best = bestPlantId(state);
    if (best) plantMult[best] = (plantMult[best] ?? 1) * gale;
  }
  // A person's hard season dims their plant; once mended it glows brighter for good.
  for (const who of HEARTS) {
    const x = heartPlantMult(state, who);
    if (x !== 1) {
      const pid = CHARACTERS[who].plant!;
      plantMult[pid] = (plantMult[pid] ?? 1) * x;
    }
  }

  const seeds = 1 + BALANCE.winterRest.seedGlowPct * state.seedsLifetime;
  const deepRoots = 1 + almanacTotal(state, 'allPlants') / 100;
  const lampRose = 1 + lampRoseGlowPct(state);
  const warmMemories = 1 + (almanacTotal(state, 'perKeepsakeGlow') / 100) * uniqueOwned(state);
  const sillGrowth = 1 + sill.growth;
  const tended = 1 + BALANCE.plants.milestoneAllGlow * milestonesReached(state) + careLift;
  const weather = conditionMult(state, 'allGlow');
  // What the town's restorations have left behind, for good.
  const town = restorationTotals(state);
  const restored = 1 + town.glowPct / 100;
  const globalMult = panes * tended * sillGrowth * seeds * deepRoots * lampRose * warmMemories * weather * restored;

  const ansel = sill.bondBonus.petalsAndTending;
  const dilly = sill.bondBonus.stamps;
  const theoRate = sill.bondBonus.offlineRate;
  const theoHours = sill.bondBonus.capHours;

  const tendMult = tendFromTools * (1 + ansel + sill.knacks.tendPct + almanacTotal(state, 'tendMult') / 100) * conditionMult(state, 'tend');
  const petalMult = (1 + ansel + sill.knacks.petalPct + almanacTotal(state, 'petalMult') / 100 + town.petalPct / 100) * conditionMult(state, 'petals');
  const stampMult = (1 + dilly + sill.knacks.stampPct + almanacTotal(state, 'stampMult') / 100 + town.stampPct / 100) * conditionMult(state, 'stamps');
  const offlineEfficiency =
    Math.min(
      BALANCE.offline.maxEfficiency,
      BALANCE.offline.efficiency + theoRate + sill.knacks.offlineRatePct + almanacTotal(state, 'offlineRate') / 100 + town.offlinePct / 100,
    ) * conditionMult(state, 'offline');
  const offlineCapHours =
    BALANCE.offline.capHours + toolCapHours + theoHours + sill.knacks.offlineCapHours + almanacTotal(state, 'offlineCapHours') + town.offlineHours;

  return {
    sill,
    globalMult,
    parts: { panes, tended, sillGrowth, seeds, deepRoots, lampRose, warmMemories, weather, restored },
    plantMult,
    tendMult,
    autoTendPerSec,
    petalMult,
    stampMult,
    offlineEfficiency,
    offlineCapHours,
  };
}
