import { BALANCE } from '../content/balance';
import { PLANT_BY_ID, PLANTS } from '../content/plants';
import { UPGRADE_BY_ID, UPGRADES } from '../content/upgrades';
import { collectBonuses, type Bonuses } from './bonuses';
import { addGlow, addPetals, petalYearFactor } from './currency';
import { grantFirst } from './firsts';
import { pushNotice } from './notices';
import * as N from './num';
import { milestoneCount, milestoneMult, nextMilestone } from './milestones';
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

export { milestoneAt, milestoneCount, milestoneMult, milestonesReached, nextMilestone } from './milestones';
import { milestoneAt } from './milestones';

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

/** One, ten, as many as you can afford, or exactly enough to reach the next milestone. */
export type BuyMode = 1 | 10 | 'next' | 'max';

type PriceState = Pick<GameState, 'plants' | 'overwintered' | 'overwinterFrom' | 'year'>;

/**
 * Endless: how many of a plant are established. Of what overwintered, up to
 * establishedPerYear for every Year since plants began to overwinter. In
 * Years 1–4 (and before the first plants overwinter) none are.
 */
export function establishedCount(state: Partial<PriceState>, id: string): number {
  return Math.min(state.overwintered?.[id] ?? 0, establishedCap(state));
}

/**
 * How many of each overwintered plant can be established in a Year: about 25
 * more every Year since plants first overwintered (0 before then).
 */
export function establishedCap(state: Partial<Pick<GameState, 'overwinterFrom' | 'year'>>, year = state.year ?? 0): number {
  const from = state.overwinterFrom ?? 0;
  if (!from || year < from) return 0;
  return BALANCE.overwinter.establishedPerYear * (year - from + 1);
}

/** The same, for the Year that tonight's Winter Rest would start (plants overwinter from then, if not before). */
export function establishedCapNext(state: Pick<GameState, 'overwinterFrom' | 'year'>): number {
  const year = state.year + 1;
  return establishedCap({ overwinterFrom: state.overwinterFrom || year }, year);
}

/**
 * Where a plant's price stands: established plants don't raise it, so a garden
 * that overwinters can grow a little further every Year. Otherwise (and in
 * Years 1–4) it's just how many you have.
 */
export function priceIndex(state: Pick<GameState, 'plants'> & Partial<PriceState>, id: string): number {
  return Math.max(0, (state.plants[id] ?? 0) - establishedCount(state, id));
}

/** What buying n more of a plant costs right now. */
export function buyCost(state: Pick<GameState, 'plants'> & Partial<PriceState>, p: PlantDef, n: number): N.Num {
  return bulkCost(p, priceIndex(state, p.id), n);
}

export function buyQuantity(state: GameState, p: PlantDef, mode: BuyMode): number {
  const owned = state.plants[p.id] ?? 0;
  if (mode === 'max') return maxBuyable(p, priceIndex(state, p.id), state.glow);
  if (mode === 'next') return nextMilestone(owned) - owned;
  return mode;
}

export function canBuyPlant(state: GameState, id: string, mode: BuyMode): boolean {
  const p = PLANT_BY_ID[id];
  if (!p || !plantAvailable(p, state)) return false;
  const n = buyQuantity(state, p, mode);
  if (n <= 0) return false;
  return N.gte(state.glow, buyCost(state, p, n));
}

export function buyPlant(state: GameState, id: string, mode: BuyMode): number {
  if (!canBuyPlant(state, id, mode)) return 0;
  const p = PLANT_BY_ID[id];
  const owned = state.plants[id] ?? 0;
  const n = buyQuantity(state, p, mode);
  state.glow = N.sub(state.glow, buyCost(state, p, n));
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
    const base = P.milestonePetals[Math.min(i, P.milestonePetals.length - 1)];
    petals += base * petalYearFactor(state.year) * d.bonuses.petalMult;
  }
  state.milestones[p.id] = now;
  const got = addPetals(state, petals);
  const at = milestoneAt(now - 1);
  pushNotice(state, STR.notices.milestone(p.name, at, Math.round(P.milestoneAllGlow * 100 * (now - reached)), got));
  if (at >= 25) grantFirst(state, 'milestone-25');
  if (at >= 100) grantFirst(state, 'milestone-100');
  if (at >= 200) grantFirst(state, 'milestone-200');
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
