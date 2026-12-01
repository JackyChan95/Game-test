import { BALANCE, HUE_ORDER } from '../content/balance';
import { CHARACTERS } from '../content/characters';
import { KEEPSAKE_BY_ID } from '../content/keepsakes';
import { ownedStats } from './keepsakes';
import type { CompanionId, GameState, Hue, Keepsake } from './types';

const S = BALANCE.sill;

export type BondCompanion = 'juniper' | 'theo' | 'dilly' | 'ansel';
export const BOND_COMPANIONS: BondCompanion[] = ['juniper', 'theo', 'dilly', 'ansel'];

export interface SlotEval {
  slot: number;
  id: string;
  /** Growth fraction after neighbour knacks. */
  growth: number;
  baseCharm: number;
  /** Charm as it counts toward Pebbles at the given hue (×1.5 when it matches). */
  charm: number;
  neighborBoost: number;
  hueMatch: boolean;
}

export type Synergy =
  | { kind: 'harmony'; hue: Hue; count: number; full: boolean; growth: number; charm: number }
  | { kind: 'wholeDay'; growth: number; charm: number }
  | { kind: 'bond'; companion: BondCompanion; count: number; tier: 1 | 2 | 3 }
  | { kind: 'correspondence'; companion: CompanionId; a: string; b: string; growth: number; charm: number };

export interface KnackTotals {
  plantMult: Record<string, number>;
  tendPct: number;
  petalPct: number;
  stampPct: number;
  offlineRatePct: number;
  offlineCapHours: number;
  eventPebblesPct: Record<Hue, number>;
}

export type BondTier = 0 | 1 | 2 | 3;

/** What the Bonds on the sill add up to, a sweetheart's counted double. */
export interface BondBonus {
  pebbles: number;
  stamps: number;
  petalsAndTending: number;
  offlineRate: number;
  capHours: number;
}

export interface SillEval {
  slots: (SlotEval | null)[];
  keepsakeGrowth: number;
  synergyGrowth: number;
  /** Total Growth fraction: Glow/s × (1 + growth). */
  growth: number;
  keepsakeCharm: number;
  synergyCharm: number;
  knackCharm: number;
  /** Total sill Charm (Lamp Rose Charm is added by the League). */
  charm: number;
  synergies: Synergy[];
  bonds: Record<BondCompanion, BondTier>;
  bondBonus: BondBonus;
  /** Plants a Bond brightens, and by how much. */
  bondPlants: Record<string, number>;
  sweetheart: BondCompanion | null;
  /** Keepsake knacks, with the Bonds' plant multipliers folded into plantMult. */
  knacks: KnackTotals;
}

export function bondTierFor(count: number): BondTier {
  const t = S.bonds.tiers;
  return count >= t[2] ? 3 : count >= t[1] ? 2 : count >= t[0] ? 1 : 0;
}

/** How many of this person's keepsakes are on the open sill. */
export function sillCountOf(state: Pick<GameState, 'sill' | 'sillOpen' | 'keepsakes'>, who: CompanionId): number {
  let n = 0;
  for (let i = 0; i < Math.min(S.slots, state.sillOpen); i++) {
    const id = state.sill[i];
    if (id && state.keepsakes[id] && KEEPSAKE_BY_ID[id]?.companion === who) n++;
  }
  return n;
}

/** A Bond's value at a tier (1–3), doubled for your sweetheart. */
export function bondValue(values: number[], tier: BondTier, sweet: boolean): number {
  return tier ? values[tier - 1] * (sweet ? S.bonds.sweetheart : 1) : 0;
}

export function sweetheartOf(state: Pick<GameState, 'flags'>): BondCompanion | null {
  const s = state.flags?.sweetheart;
  return s && (BOND_COMPANIONS as string[]).includes(s) ? (s as BondCompanion) : null;
}

/** The keepsakes on the open part of the sill, by slot. */
export function sillKeepsakes(state: Pick<GameState, 'sill' | 'sillOpen' | 'keepsakes'>): (Keepsake | null)[] {
  const out: (Keepsake | null)[] = [];
  for (let i = 0; i < S.slots; i++) {
    const id = i < state.sillOpen ? state.sill[i] : null;
    out.push(id && state.keepsakes[id] ? KEEPSAKE_BY_ID[id] ?? null : null);
  }
  return out;
}

/** Dawn, Noon, Dusk and Night all on the sill, in any order. */
export function hasWholeDay(hues: (Hue | null)[]): boolean {
  return HUE_ORDER.every((h) => hues.includes(h));
}

export function evaluateSill(state: GameState, eventHue?: Hue): SillEval {
  const defs = sillKeepsakes(state);
  const boosts = defs.map(() => 0);
  defs.forEach((d, i) => {
    if (d?.knack?.type === 'neighborGrowth') {
      if (i > 0 && defs[i - 1]) boosts[i - 1] += d.knack.pct / 100;
      if (i < defs.length - 1 && defs[i + 1]) boosts[i + 1] += d.knack.pct / 100;
    }
  });

  const knacks: KnackTotals = {
    plantMult: {},
    tendPct: 0,
    petalPct: 0,
    stampPct: 0,
    offlineRatePct: 0,
    offlineCapHours: 0,
    eventPebblesPct: { dawn: 0, noon: 0, dusk: 0, night: 0 },
  };
  const hueCount: Record<Hue, number> = { dawn: 0, noon: 0, dusk: 0, night: 0 };
  const companionCount: Record<CompanionId, number> = { juniper: 0, theo: 0, dilly: 0, ansel: 0, wren: 0 };

  let keepsakeGrowth = 0;
  let keepsakeCharm = 0;
  const slots: (SlotEval | null)[] = defs.map((d, i) => {
    if (!d) return null;
    const st = ownedStats(state, d.id);
    const growth = st.growth * (1 + boosts[i]);
    const hueMatch = !!eventHue && d.hue === eventHue;
    const charm = st.charm * (hueMatch ? BALANCE.pebbles.hueMatchCharm : 1);
    keepsakeGrowth += growth;
    keepsakeCharm += charm;
    hueCount[d.hue]++;
    companionCount[d.companion]++;
    const k = d.knack;
    if (k) {
      switch (k.type) {
        case 'plantMult':
          knacks.plantMult[k.plantId] = (knacks.plantMult[k.plantId] ?? 1) * k.x;
          break;
        case 'tendMult':
          knacks.tendPct += k.pct / 100;
          break;
        case 'petalMult':
          knacks.petalPct += k.pct / 100;
          break;
        case 'stampMult':
          knacks.stampPct += k.pct / 100;
          break;
        case 'offlineRate':
          knacks.offlineRatePct += k.pct / 100;
          break;
        case 'offlineCapHours':
          knacks.offlineCapHours += k.hours;
          break;
        case 'eventPebbles':
          knacks.eventPebblesPct[k.hue] += k.pct / 100;
          break;
        default:
          break;
      }
    }
    return { slot: i, id: d.id, growth, baseCharm: st.charm, charm, neighborBoost: boosts[i], hueMatch };
  });

  // perHue knacks: +charm for each *other* keepsake of that hue on the sill.
  let knackCharm = 0;
  defs.forEach((d) => {
    if (d?.knack?.type === 'perHue') {
      const others = hueCount[d.knack.hue] - (d.hue === d.knack.hue ? 1 : 0);
      knackCharm += d.knack.charm * others;
    }
  });

  const synergies: Synergy[] = [];
  for (const hue of HUE_ORDER) {
    const c = hueCount[hue];
    if (c >= S.harmony.full.count) {
      synergies.push({ kind: 'harmony', hue, count: c, full: true, growth: S.harmony.full.growth, charm: S.harmony.full.charm });
    } else if (c >= S.harmony.small.count) {
      synergies.push({ kind: 'harmony', hue, count: c, full: false, growth: S.harmony.small.growth, charm: 0 });
    }
  }
  if (hasWholeDay(defs.map((d) => d?.hue ?? null))) {
    synergies.push({ kind: 'wholeDay', growth: S.wholeDay.growth, charm: S.wholeDay.charm });
  }
  const bonds: Record<BondCompanion, BondTier> = { juniper: 0, theo: 0, dilly: 0, ansel: 0 };
  const sweetheart = sweetheartOf(state);
  const bondPlants: Record<string, number> = {};
  for (const c of BOND_COMPANIONS) {
    const n = companionCount[c];
    const tier = bondTierFor(n);
    bonds[c] = tier;
    if (tier !== 0) {
      synergies.push({ kind: 'bond', companion: c, count: n, tier });
      const plant = CHARACTERS[c].plant;
      if (plant) {
        const x = bondValue(S.bonds.plant[c], tier, sweetheart === c);
        bondPlants[plant] = (bondPlants[plant] ?? 1) * x;
        knacks.plantMult[plant] = (knacks.plantMult[plant] ?? 1) * x;
      }
    }
  }
  const SB = S.bonds;
  const bondBonus: BondBonus = {
    pebbles: bondValue(SB.juniper.pebbles, bonds.juniper, sweetheart === 'juniper'),
    stamps: bondValue(SB.dilly.stamps, bonds.dilly, sweetheart === 'dilly'),
    petalsAndTending: bondValue(SB.ansel.petalsAndTending, bonds.ansel, sweetheart === 'ansel'),
    offlineRate: bondValue(SB.theo.offlineRate, bonds.theo, sweetheart === 'theo'),
    capHours: bondValue(SB.theo.capHours, bonds.theo, sweetheart === 'theo'),
  };
  const onSill = new Set(defs.filter(Boolean).map((d) => d!.id));
  defs.forEach((d) => {
    if (d?.pairId && d.pairHalf === 'A' && onSill.has(d.pairId)) {
      synergies.push({
        kind: 'correspondence',
        companion: d.companion,
        a: d.id,
        b: d.pairId,
        growth: S.correspondence.growth,
        charm: S.correspondence.charm,
      });
    }
  });

  let synergyGrowth = 0;
  let synergyCharm = 0;
  for (const s of synergies) {
    if (s.kind === 'harmony' || s.kind === 'wholeDay' || s.kind === 'correspondence') {
      synergyGrowth += s.growth;
      synergyCharm += s.charm;
    }
  }

  return {
    slots,
    keepsakeGrowth,
    synergyGrowth,
    growth: keepsakeGrowth + synergyGrowth,
    keepsakeCharm,
    synergyCharm,
    knackCharm,
    charm: keepsakeCharm + synergyCharm + knackCharm,
    synergies,
    bonds,
    bondBonus,
    bondPlants,
    sweetheart,
    knacks,
  };
}

/** The pairs (A halves) currently complete on the sill. */
export function completePairs(state: GameState): string[] {
  return evaluateSill(state)
    .synergies.filter((s): s is Extract<Synergy, { kind: 'correspondence' }> => s.kind === 'correspondence')
    .map((s) => s.a);
}

// ----------------------------------------------------------- readout hints

export type SillHint =
  | { kind: 'harmony'; hue: Hue; full: boolean }
  | { kind: 'wholeDay'; hue: Hue }
  | { kind: 'bond'; companion: BondCompanion; tier: 1 | 2 | 3 }
  | { kind: 'correspondence'; on: string; missing: string; owned: boolean };

/** What is exactly one keepsake away. */
export function sillHints(state: GameState): SillHint[] {
  const defs = sillKeepsakes(state);
  const open = state.sillOpen;
  const hasEmpty = defs.slice(0, open).some((d) => !d);
  const hints: SillHint[] = [];
  const hueCount: Record<Hue, number> = { dawn: 0, noon: 0, dusk: 0, night: 0 };
  const comp: Record<CompanionId, number> = { juniper: 0, theo: 0, dilly: 0, ansel: 0, wren: 0 };
  defs.forEach((d) => {
    if (d) {
      hueCount[d.hue]++;
      comp[d.companion]++;
    }
  });
  if (hasEmpty) {
    for (const hue of HUE_ORDER) {
      if (hueCount[hue] === S.harmony.small.count - 1) hints.push({ kind: 'harmony', hue, full: false });
      if (hueCount[hue] === S.harmony.full.count - 1) hints.push({ kind: 'harmony', hue, full: true });
    }
    for (const c of BOND_COMPANIONS) {
      S.bonds.tiers.forEach((need, i) => {
        if (comp[c] === need - 1) hints.push({ kind: 'bond', companion: c, tier: (i + 1) as 1 | 2 | 3 });
      });
    }
  }
  // A Whole Day is one hue away when three of the four are on the sill and there's room.
  const missing = HUE_ORDER.filter((h) => hueCount[h] === 0);
  if (missing.length === 1 && hasEmpty) hints.push({ kind: 'wholeDay', hue: missing[0] });
  const onSill = new Set(defs.filter(Boolean).map((d) => d!.id));
  defs.forEach((d) => {
    if (d?.pairId && !onSill.has(d.pairId)) {
      hints.push({ kind: 'correspondence', on: d.id, missing: d.pairId, owned: !!state.keepsakes[d.pairId] });
    }
  });
  return hints;
}
