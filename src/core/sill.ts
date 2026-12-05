import { BALANCE, HUE_ORDER } from '../content/balance';
import { CHARACTERS, HEART_FOR_PLANT } from '../content/characters';
import { KEEPSAKE_BY_ID } from '../content/keepsakes';
import { PLANTS, PLANT_BY_ID } from '../content/plants';
import { conditionMult } from './conditions';
import { ownedStats } from './keepsakes';
import { SEASONS, type CompanionId, type GameState, type Hue, type Keepsake } from './types';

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
  | { kind: 'bond'; companion: BondCompanion; count: number; tier: 1 | 2 | 3; close?: boolean }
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

/** The Bond for this many of someone's keepsakes on the sill; a friend's counts one tier higher. */
export function bondTierFor(count: number, friend = false): BondTier {
  const t = S.bonds.tiers;
  const base = count >= t[2] ? 3 : count >= t[1] ? 2 : count >= t[0] ? 1 : 0;
  return (friend ? Math.min(3, base + 1) : base) as BondTier;
}

/**
 * Close: you answered their Correspondence, as a friend or as something more.
 * Their Bond counts one tier higher, so it is on even with none of their
 * keepsakes on the sill. Your sweetheart's Bond also counts double.
 */
export function isClose(flags: Record<string, string>, who: CompanionId): boolean {
  return !!flags[`reply:${who}`];
}

/** A friend: close, but not your sweetheart (a former sweetheart stays a friend). */
export function isFriend(flags: Record<string, string>, who: CompanionId): boolean {
  return isClose(flags, who) && flags.sweetheart !== who;
}

/** Their Bond right now: keepsakes on the sill, plus a tier if you're close. */
export function bondTierNow(state: Pick<GameState, 'sill' | 'sillOpen' | 'keepsakes' | 'flags'>, who: BondCompanion): BondTier {
  return bondTierFor(sillCountOf(state, who), isClose(state.flags, who));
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

/**
 * The rate of the best plant you can grow right now. Bonds lift their plant
 * toward it, so a Bond keeps mattering as better plants arrive. A Bond on the
 * sill can bring its person's plant in early, so it counts here too.
 */
export function bestPlantRate(
  state: Pick<GameState, 'year' | 'season' | 'endless'> & Partial<Pick<GameState, 'chapter' | 'flags'>>,
  counts: Partial<Record<CompanionId, number>>,
): number {
  const si = SEASONS.indexOf(state.season);
  let best = 0;
  for (const p of PLANTS) {
    if (p.endless && !state.endless) continue;
    if (state.year < p.availableFrom.year) continue;
    if (p.unlockChapter && (state.chapter ?? 0) < p.unlockChapter) continue;
    const heart = HEART_FOR_PLANT[p.id];
    const bonded = !!heart && ((counts[heart] ?? 0) >= S.bonds.tiers[0] || (!!state.flags && isClose(state.flags, heart)));
    const here = p.availableFrom.year > 1 || si >= SEASONS.indexOf(p.availableFrom.season) || bonded;
    if (here && p.rate > best) best = p.rate;
  }
  return best;
}

/**
 * A Bond lifts their plant toward your best plant's rate (a Full Bond the
 * most), with a small floor for when theirs is close to the best already. A
 * sweetheart's lift counts double.
 */
export function bondLift(who: BondCompanion, best: number, tier: BondTier, sweet: boolean): number {
  if (!tier) return 1;
  const rate = PLANT_BY_ID[CHARACTERS[who].plant!].rate;
  const lift = Math.max(S.bonds.minLift[tier - 1], S.bonds.liftScale[who][tier - 1] * (best / rate) ** S.bonds.liftPower);
  return lift * (sweet ? S.bonds.sweetheart : 1);
}

/** What their plant's lift would be at a tier, on the current sill (for the Bond screens). */
export function bondLiftNow(state: GameState, who: BondCompanion, tier: BondTier, sweet: boolean): number {
  const counts: Partial<Record<CompanionId, number>> = {};
  for (const c of BOND_COMPANIONS) counts[c] = sillCountOf(state, c);
  return bondLift(who, bestPlantRate(state, counts), tier, sweet);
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
  const best = bestPlantRate(state, companionCount);
  // A Year for Friends (this Year's weather): every Bond counts for more.
  const friendsYear = conditionMult(state, 'bond');
  for (const c of BOND_COMPANIONS) {
    const n = companionCount[c];
    const close = isClose(state.flags, c);
    const tier = bondTierFor(n, close);
    bonds[c] = tier;
    if (tier !== 0) {
      synergies.push({ kind: 'bond', companion: c, count: n, tier, close });
      const plant = CHARACTERS[c].plant;
      if (plant) {
        const x = bondLift(c, best, tier, sweetheart === c) * friendsYear;
        bondPlants[plant] = (bondPlants[plant] ?? 1) * x;
        knacks.plantMult[plant] = (knacks.plantMult[plant] ?? 1) * x;
      }
    }
  }
  const SB = S.bonds;
  const bondBonus: BondBonus = {
    pebbles: bondValue(SB.juniper.pebbles, bonds.juniper, sweetheart === 'juniper') * friendsYear,
    stamps: bondValue(SB.dilly.stamps, bonds.dilly, sweetheart === 'dilly') * friendsYear,
    petalsAndTending: bondValue(SB.ansel.petalsAndTending, bonds.ansel, sweetheart === 'ansel') * friendsYear,
    offlineRate: bondValue(SB.theo.offlineRate, bonds.theo, sweetheart === 'theo') * friendsYear,
    capHours: bondValue(SB.theo.capHours, bonds.theo, sweetheart === 'theo') * friendsYear,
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
      // When you're close, tiers come one step sooner: the next needs the keepsake count one tier down.
      const friend = isClose(state.flags, c);
      S.bonds.tiers.forEach((need, i) => {
        const tier = (friend ? i + 2 : i + 1) as 1 | 2 | 3 | 4;
        if (tier <= 3 && comp[c] === need - 1) hints.push({ kind: 'bond', companion: c, tier: tier as 1 | 2 | 3 });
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
