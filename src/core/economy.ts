import { BALANCE } from '../content/balance';
import { PLANT_BY_ID, PLANTS } from '../content/plants';
import { UPGRADE_BY_ID, UPGRADES } from '../content/upgrades';
import { collectBonuses, type Bonuses } from './bonuses';
import { addGlow, addPetals, petalYearFactor } from './currency';
import { grantFirst } from './firsts';
import { pushNotice } from './notices';
import * as N from './num';
import { plantAvailable } from './seasons';
import { STR } from '../content/strings';
import type { GameState, PlantDef, UpgradeDef } from './types';

const P = BALANCE.plants;

// ------------------------------------------------------------------ plants

export function plantCost(p: PlantDef, owned: number): N.Num {
  return N.mul(p.baseCost, Math.pow(P.costGrowth, owned));
}

export function bulkCost(p: PlantDef, owned: number, n: number): N.Num {
  return N.sumGeometric(plantCost(p, owned), P.costGrowth, n);
}

export function maxBuyable(p: PlantDef, owned: number, glow: N.Num): number {
  return N.maxAffordable(glow, plantCost(p, owned), P.costGrowth);
}

/** Output doubles at 25, 50, 100, 150 and 200 owned. */
export function milestoneCount(owned: number): number {
  let c = 0;
  for (const m of P.milestones) if (owned >= m) c++;
  return c;
}

export function milestoneMult(owned: number): number {
  return Math.pow(P.milestoneMult, milestoneCount(owned));
}

export function nextMilestone(owned: number): number | null {
  for (const m of P.milestones) if (owned < m) return m;
  return null;
}

// ----------------------------------------------------------------- derived

export interface Derived {
  bonuses: Bonuses;
  /** Glow/s from each plant after every multiplier. */
  plantRates: Record<string, number>;
  glowPerSec: number;
}

export function plantRate(state: GameState, p: PlantDef, b: Bonuses): number {
  const owned = state.plants[p.id] ?? 0;
  if (owned <= 0) return 0;
  return p.rate * owned * milestoneMult(owned) * (b.plantMult[p.id] ?? 1) * b.globalMult;
}

export function derive(state: GameState): Derived {
  const bonuses = collectBonuses(state);
  const plantRates: Record<string, number> = {};
  let glowPerSec = 0;
  for (const p of PLANTS) {
    const r = plantRate(state, p, bonuses);
    plantRates[p.id] = r;
    glowPerSec += r;
  }
  return { bonuses, plantRates, glowPerSec };
}

export function glowPerSec(state: GameState): number {
  return derive(state).glowPerSec;
}

// ----------------------------------------------------------------- tending

export function tendGain(d: Derived): number {
  return (BALANCE.tending.flat + BALANCE.tending.pctOfRate * d.glowPerSec) * d.bonuses.tendMult;
}

export function petalChance(d: Derived): number {
  return Math.min(1, BALANCE.tending.petalChance * d.bonuses.petalMult);
}

export interface TendResult {
  glow: number;
  petal: boolean;
}

/** Tap the glasshouse: 1 + 5% of current Glow/s, with a chance of a Petal. */
export function tend(state: GameState, roll: number, d?: Derived, auto = false): TendResult {
  const dd = d ?? derive(state);
  const glow = tendGain(dd);
  addGlow(state, glow);
  state.stats.tends += 1;
  const petal = roll < petalChance(dd);
  if (petal) {
    addPetals(state, 1);
    if (!auto) pushNotice(state, STR.notices.petal);
  }
  if (!auto) grantFirst(state, 'first-tend');
  return { glow, petal };
}

// ------------------------------------------------------------------ buying

export type BuyMode = 1 | 10 | 'max';

export function buyQuantity(state: GameState, p: PlantDef, mode: BuyMode): number {
  const owned = state.plants[p.id] ?? 0;
  if (mode === 'max') return maxBuyable(p, owned, state.glow);
  return mode;
}

export function canBuyPlant(state: GameState, id: string, mode: BuyMode): boolean {
  const p = PLANT_BY_ID[id];
  if (!p || !plantAvailable(p, state)) return false;
  const n = buyQuantity(state, p, mode);
  if (n <= 0) return false;
  return N.gte(state.glow, bulkCost(p, state.plants[id] ?? 0, n));
}

export function buyPlant(state: GameState, id: string, mode: BuyMode): number {
  if (!canBuyPlant(state, id, mode)) return 0;
  const p = PLANT_BY_ID[id];
  const owned = state.plants[id] ?? 0;
  const n = buyQuantity(state, p, mode);
  state.glow = N.sub(state.glow, bulkCost(p, owned, n));
  state.plants[id] = owned + n;
  checkMilestones(state, p);
  grantFirst(state, 'first-plant');
  if (PLANTS.filter((x) => !x.endless && x.availableFrom.year === 1).every((x) => (state.plants[x.id] ?? 0) > 0)) {
    grantFirst(state, 'every-plant');
  }
  return n;
}

function checkMilestones(state: GameState, p: PlantDef): void {
  const owned = state.plants[p.id] ?? 0;
  const reached = state.milestones[p.id] ?? 0;
  const now = milestoneCount(owned);
  if (now <= reached) return;
  const d = derive(state);
  let petals = 0;
  for (let i = reached; i < now; i++) {
    petals += P.milestonePetals[i] * petalYearFactor(state.year) * d.bonuses.petalMult;
  }
  state.milestones[p.id] = now;
  const got = addPetals(state, petals);
  pushNotice(state, STR.notices.milestone(p.name, P.milestones[now - 1], got));
  if (P.milestones[now - 1] >= 25) grantFirst(state, 'milestone-25');
  if (P.milestones[now - 1] >= 100) grantFirst(state, 'milestone-100');
  if (P.milestones[now - 1] >= 200) grantFirst(state, 'milestone-200');
}

// ---------------------------------------------------------------- upgrades

export type UpgradeStatus = 'owned' | 'available' | 'poor' | 'locked';

export function upgradeStatus(state: GameState, u: UpgradeDef): UpgradeStatus {
  if (state.upgrades[u.id]) return 'owned';
  const r = u.requires;
  if (r?.upgrade && !state.upgrades[r.upgrade]) return 'locked';
  if (r?.plantId) {
    const p = PLANT_BY_ID[r.plantId];
    if (!plantAvailable(p, state)) return 'locked';
    if ((state.plants[r.plantId] ?? 0) < (r.owned ?? 1)) return 'locked';
  }
  return N.gte(state.glow, u.cost) ? 'available' : 'poor';
}

export function buyUpgrade(state: GameState, id: string): boolean {
  const u = UPGRADE_BY_ID[id];
  if (!u || upgradeStatus(state, u) !== 'available') return false;
  state.glow = N.sub(state.glow, u.cost);
  state.upgrades[id] = true;
  grantFirst(state, 'first-upgrade');
  return true;
}

/**
 * Upgrades worth showing: the next rank of each line whose earlier ranks are
 * owned. Plant care lines appear once you own one of that plant.
 */
export function visibleUpgrades(state: GameState): UpgradeDef[] {
  const out: UpgradeDef[] = [];
  const seenGroup = new Set<string>();
  for (const u of UPGRADES) {
    if (state.upgrades[u.id]) continue;
    if (u.requires?.upgrade && !state.upgrades[u.requires.upgrade]) continue;
    if (u.group !== 'tools' && seenGroup.has(u.group)) continue;
    if (u.requires?.plantId) {
      const p = PLANT_BY_ID[u.requires.plantId];
      if (!plantAvailable(p, state) || (state.plants[p.id] ?? 0) < 1) continue;
    }
    seenGroup.add(u.group);
    out.push(u);
  }
  return out.sort((a, b) => a.cost - b.cost);
}
